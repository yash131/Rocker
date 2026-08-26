from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import asyncio
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# LLM API Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app
app = FastAPI(title="ROCKER API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ======================= MODELS =======================

class UserBase(BaseModel):
    email: EmailStr
    name: str
    picture: Optional[str] = None

class User(UserBase):
    user_id: str
    role: str = "user"
    created_at: datetime

class UserSession(BaseModel):
    session_id: str
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime

class ProjectCreate(BaseModel):
    project_name: str
    description: Optional[str] = ""
    original_prompt: str

class Project(BaseModel):
    project_id: str
    user_id: str
    project_name: str
    description: str
    original_prompt: str
    status: str = "created"
    deployment_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

class ProjectFile(BaseModel):
    file_id: str
    project_id: str
    file_name: str
    file_path: str
    file_content: str
    created_at: datetime

class Deployment(BaseModel):
    deployment_id: str
    project_id: str
    deployment_url: str
    status: str
    logs: List[str] = []
    created_at: datetime

class ContactMessage(BaseModel):
    message_id: str
    name: str
    email: EmailStr
    message: str
    created_at: datetime
    is_read: bool = False

class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    message: str

class ActivityLog(BaseModel):
    log_id: str
    user_id: str
    action: str
    details: Optional[Dict[str, Any]] = None
    timestamp: datetime

class AIPromptRequest(BaseModel):
    prompt: str
    project_id: Optional[str] = None

class AICodeUpdateRequest(BaseModel):
    project_id: str
    instruction: str
    file_path: Optional[str] = None

# ======================= AUTH HELPERS =======================

async def get_session_token(request: Request) -> Optional[str]:
    """Extract session token from cookies or Authorization header"""
    # Check cookies first
    session_token = request.cookies.get("session_token")
    if session_token:
        return session_token
    
    # Fallback to Authorization header
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        return auth_header.split(" ")[1]
    
    return None

async def get_current_user(request: Request) -> User:
    """Get current authenticated user"""
    session_token = await get_session_token(request)
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    # Convert datetime if needed
    if isinstance(user_doc.get("created_at"), str):
        user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])
    
    return User(**user_doc)

async def get_admin_user(request: Request) -> User:
    """Get current user and verify admin role"""
    user = await get_current_user(request)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

async def log_activity(user_id: str, action: str, details: Optional[Dict] = None):
    """Log user activity"""
    log = {
        "log_id": f"log_{uuid.uuid4().hex[:12]}",
        "user_id": user_id,
        "action": action,
        "details": details,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.activity_logs.insert_one(log)

# ======================= AUTH ROUTES =======================

@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id from Emergent Auth for a session"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth to get user data
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session_id")
            
            user_data = auth_response.json()
        except Exception as e:
            logger.error(f"Auth error: {e}")
            raise HTTPException(status_code=500, detail="Authentication failed")
    
    # Check if user exists
    existing_user = await db.users.find_one(
        {"email": user_data["email"]},
        {"_id": 0}
    )
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user data if needed
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": user_data["name"],
                "picture": user_data.get("picture")
            }}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": user_data["email"],
            "name": user_data["name"],
            "picture": user_data.get("picture"),
            "role": "user",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
        await log_activity(user_id, "user_registered", {"email": user_data["email"]})
    
    # Create session
    session_token = user_data.get("session_token", f"sess_{uuid.uuid4().hex}")
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session_doc = {
        "session_id": f"sess_{uuid.uuid4().hex[:12]}",
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    await log_activity(user_id, "user_login", {"email": user_data["email"]})
    
    # Get user for response
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    
    return {
        "user": user_doc,
        "session_token": session_token
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    """Get current authenticated user"""
    user = await get_current_user(request)
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = await get_session_token(request)
    
    if session_token:
        # Delete session
        await db.user_sessions.delete_one({"session_token": session_token})
    
    # Clear cookie
    response.delete_cookie(key="session_token", path="/")
    
    return {"message": "Logged out successfully"}

# ======================= PROJECT ROUTES =======================

@api_router.post("/projects", response_model=Dict)
async def create_project(project: ProjectCreate, request: Request):
    """Create a new project"""
    user = await get_current_user(request)
    
    now = datetime.now(timezone.utc).isoformat()
    project_doc = {
        "project_id": f"proj_{uuid.uuid4().hex[:12]}",
        "user_id": user.user_id,
        "project_name": project.project_name,
        "description": project.description or "",
        "original_prompt": project.original_prompt,
        "status": "created",
        "deployment_url": None,
        "created_at": now,
        "updated_at": now
    }
    
    await db.projects.insert_one(project_doc)
    await log_activity(user.user_id, "project_created", {"project_id": project_doc["project_id"]})
    
    # Remove _id before returning
    project_doc.pop("_id", None)
    return project_doc

@api_router.get("/projects", response_model=List[Dict])
async def get_projects(request: Request):
    """Get all projects for current user"""
    user = await get_current_user(request)
    
    projects = await db.projects.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    return projects

@api_router.get("/projects/{project_id}", response_model=Dict)
async def get_project(project_id: str, request: Request):
    """Get a specific project"""
    user = await get_current_user(request)
    
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get project files
    files = await db.project_files.find(
        {"project_id": project_id},
        {"_id": 0}
    ).to_list(1000)
    
    project["files"] = files
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, request: Request):
    """Delete a project"""
    user = await get_current_user(request)
    
    # Verify ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Delete project and related data
    await db.projects.delete_one({"project_id": project_id})
    await db.project_files.delete_many({"project_id": project_id})
    await db.deployments.delete_many({"project_id": project_id})
    
    await log_activity(user.user_id, "project_deleted", {"project_id": project_id})
    
    return {"message": "Project deleted successfully"}

@api_router.put("/projects/{project_id}")
async def update_project(project_id: str, updates: Dict, request: Request):
    """Update project details"""
    user = await get_current_user(request)
    
    # Verify ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update allowed fields
    allowed_fields = ["project_name", "description", "status"]
    update_data = {k: v for k, v in updates.items() if k in allowed_fields}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.projects.update_one(
        {"project_id": project_id},
        {"$set": update_data}
    )
    
    updated = await db.projects.find_one({"project_id": project_id}, {"_id": 0})
    return updated

# ======================= PROJECT FILES ROUTES =======================

@api_router.post("/projects/{project_id}/files")
async def create_file(project_id: str, file_data: Dict, request: Request):
    """Create or update a file in the project"""
    user = await get_current_user(request)
    
    # Verify project ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    file_path = file_data.get("file_path", "")
    file_name = file_data.get("file_name", file_path.split("/")[-1] if file_path else "untitled")
    file_content = file_data.get("file_content", "")
    
    # Check if file exists
    existing = await db.project_files.find_one({
        "project_id": project_id,
        "file_path": file_path
    })
    
    now = datetime.now(timezone.utc).isoformat()
    
    if existing:
        await db.project_files.update_one(
            {"project_id": project_id, "file_path": file_path},
            {"$set": {"file_content": file_content, "updated_at": now}}
        )
        file_id = existing.get("file_id")
    else:
        file_id = f"file_{uuid.uuid4().hex[:12]}"
        file_doc = {
            "file_id": file_id,
            "project_id": project_id,
            "file_name": file_name,
            "file_path": file_path,
            "file_content": file_content,
            "created_at": now,
            "updated_at": now
        }
        await db.project_files.insert_one(file_doc)
    
    return {"file_id": file_id, "message": "File saved"}

@api_router.get("/projects/{project_id}/files")
async def get_files(project_id: str, request: Request):
    """Get all files for a project"""
    user = await get_current_user(request)
    
    # Verify project ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    files = await db.project_files.find(
        {"project_id": project_id},
        {"_id": 0}
    ).to_list(1000)
    
    return files

@api_router.delete("/projects/{project_id}/files/{file_id}")
async def delete_file(project_id: str, file_id: str, request: Request):
    """Delete a file from the project"""
    user = await get_current_user(request)
    
    # Verify project ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    result = await db.project_files.delete_one({
        "project_id": project_id,
        "file_id": file_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="File not found")
    
    return {"message": "File deleted"}

# ======================= AI ROUTES =======================

from emergentintegrations.llm.chat import LlmChat, UserMessage

async def call_llm(provider: str, model: str, system_message: str, user_prompt: str) -> str:
    """Call LLM with specific provider and model"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"rocker_{uuid.uuid4().hex[:8]}",
            system_message=system_message
        ).with_model(provider, model)
        
        message = UserMessage(text=user_prompt)
        response = await chat.send_message(message)
        return response
    except Exception as e:
        logger.error(f"LLM Error ({provider}/{model}): {e}")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

@api_router.post("/ai/plan")
async def ai_plan(req: AIPromptRequest, request: Request):
    """Generate project plan using Planner Agent (Claude)"""
    user = await get_current_user(request)
    
    system_message = """You are the PLANNER AGENT for ROCKER, an AI software engineering platform.
Your role is to analyze user prompts and create a structured development plan.

Output a JSON object with:
{
    "project_name": "suggested name",
    "description": "brief description",
    "features": ["feature1", "feature2"],
    "tech_stack": {
        "frontend": "React/Next.js",
        "backend": "Node.js/Python",
        "database": "MongoDB/PostgreSQL",
        "other": []
    },
    "pages": ["page1", "page2"],
    "api_endpoints": ["/api/endpoint1"],
    "estimated_files": 10,
    "complexity": "low/medium/high"
}"""
    
    response = await call_llm(
        "anthropic",
        "claude-sonnet-4-5-20250929",
        system_message,
        f"Create a development plan for this application:\n\n{req.prompt}"
    )
    
    await log_activity(user.user_id, "ai_plan_generated", {"prompt_length": len(req.prompt)})
    
    # Try to parse as JSON
    try:
        # Extract JSON from response
        json_start = response.find('{')
        json_end = response.rfind('}') + 1
        if json_start >= 0 and json_end > json_start:
            plan_data = json.loads(response[json_start:json_end])
            return {"plan": plan_data, "raw": response}
    except:
        pass
    
    return {"plan": None, "raw": response}

@api_router.post("/ai/architect")
async def ai_architect(req: AIPromptRequest, request: Request):
    """Generate architecture using Architect Agent (Gemini)"""
    user = await get_current_user(request)
    
    system_message = """You are the ARCHITECT AGENT for ROCKER.
Design the technical architecture including:
- File structure
- Component hierarchy
- Database schema
- API design

Output structured JSON with file_structure, components, database_schema, api_routes."""
    
    response = await call_llm(
        "gemini",
        "gemini-3-flash-preview",
        system_message,
        f"Design architecture for:\n\n{req.prompt}"
    )
    
    await log_activity(user.user_id, "ai_architect_generated", {"prompt_length": len(req.prompt)})
    
    return {"architecture": response}

@api_router.post("/ai/generate")
async def ai_generate(req: AIPromptRequest, request: Request):
    """Generate code using Code Generator Agent (OpenAI)"""
    user = await get_current_user(request)
    
    system_message = """You are the CODE GENERATOR AGENT for ROCKER.
Generate production-ready code based on the requirements.

Return a JSON object with this structure:
{
    "files": [
        {
            "path": "src/App.js",
            "content": "// file content here",
            "language": "javascript"
        }
    ],
    "instructions": "Setup instructions",
    "dependencies": {"npm": [], "pip": []}
}

Generate complete, working code. Include all necessary imports and exports."""
    
    response = await call_llm(
        "openai",
        "gpt-5.2",
        system_message,
        f"Generate code for:\n\n{req.prompt}"
    )
    
    await log_activity(user.user_id, "ai_code_generated", {"prompt_length": len(req.prompt)})
    
    # Try to parse files
    try:
        json_start = response.find('{')
        json_end = response.rfind('}') + 1
        if json_start >= 0 and json_end > json_start:
            code_data = json.loads(response[json_start:json_end])
            
            # If project_id provided, save files
            if req.project_id:
                for file_info in code_data.get("files", []):
                    file_doc = {
                        "file_id": f"file_{uuid.uuid4().hex[:12]}",
                        "project_id": req.project_id,
                        "file_name": file_info["path"].split("/")[-1],
                        "file_path": file_info["path"],
                        "file_content": file_info["content"],
                        "created_at": datetime.now(timezone.utc).isoformat()
                    }
                    await db.project_files.insert_one(file_doc)
                
                # Update project status
                await db.projects.update_one(
                    {"project_id": req.project_id},
                    {"$set": {"status": "generated", "updated_at": datetime.now(timezone.utc).isoformat()}}
                )
            
            return {"code": code_data, "raw": response}
    except Exception as e:
        logger.error(f"Failed to parse code: {e}")
    
    return {"code": None, "raw": response}

@api_router.post("/ai/debug")
async def ai_debug(req: Dict, request: Request):
    """Debug code using Debug Agent (Claude)"""
    user = await get_current_user(request)
    
    code = req.get("code", "")
    error = req.get("error", "")
    
    system_message = """You are the DEBUG AGENT for ROCKER.
Analyze code and errors to identify and fix bugs.

Return JSON with:
{
    "issues": [{"line": 1, "description": "issue", "severity": "high/medium/low"}],
    "fixed_code": "corrected code",
    "explanation": "what was wrong and how it was fixed"
}"""
    
    prompt = f"Debug this code:\n\n```\n{code}\n```\n\nError:\n{error}"
    
    response = await call_llm(
        "anthropic",
        "claude-sonnet-4-5-20250929",
        system_message,
        prompt
    )
    
    await log_activity(user.user_id, "ai_debug", {"code_length": len(code)})
    
    return {"debug_result": response}

@api_router.post("/ai/update")
async def ai_update(req: AICodeUpdateRequest, request: Request):
    """Update code based on instructions using all agents"""
    user = await get_current_user(request)
    
    # Get current project files
    files = await db.project_files.find(
        {"project_id": req.project_id},
        {"_id": 0}
    ).to_list(1000)
    
    if not files:
        raise HTTPException(status_code=404, detail="No files found in project")
    
    files_context = "\n\n".join([
        f"=== {f['file_path']} ===\n{f['file_content']}"
        for f in files[:10]  # Limit context
    ])
    
    system_message = """You are the UPDATE AGENT for ROCKER.
Modify existing code based on user instructions.

Return JSON with:
{
    "modified_files": [
        {"path": "file/path.js", "content": "new content"}
    ],
    "changes_summary": "what was changed"
}"""
    
    prompt = f"Current files:\n{files_context}\n\nInstruction: {req.instruction}"
    
    response = await call_llm(
        "openai",
        "gpt-5.2",
        system_message,
        prompt
    )
    
    await log_activity(user.user_id, "ai_update", {"project_id": req.project_id})
    
    return {"update_result": response}

@api_router.post("/ai/explain")
async def ai_explain(req: Dict, request: Request):
    """Explain code using Gemini"""
    user = await get_current_user(request)
    
    code = req.get("code", "")
    
    system_message = """You are a code explanation expert.
Explain the code in a clear, educational manner.
Include:
- Purpose of the code
- How it works step by step
- Key concepts used
- Potential improvements"""
    
    response = await call_llm(
        "gemini",
        "gemini-3-flash-preview",
        system_message,
        f"Explain this code:\n\n```\n{code}\n```"
    )
    
    return {"explanation": response}

# ======================= DEPLOYMENT ROUTES =======================

@api_router.post("/deploy")
async def deploy_project(req: Dict, request: Request):
    """Simulate deployment of a project"""
    user = await get_current_user(request)
    
    project_id = req.get("project_id")
    if not project_id:
        raise HTTPException(status_code=400, detail="project_id required")
    
    # Verify ownership
    project = await db.projects.find_one(
        {"project_id": project_id, "user_id": user.user_id}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Simulate deployment
    deployment_id = f"deploy_{uuid.uuid4().hex[:12]}"
    deployment_url = f"https://{project['project_name'].lower().replace(' ', '-')}-{uuid.uuid4().hex[:6]}.rocker.app"
    
    deployment_doc = {
        "deployment_id": deployment_id,
        "project_id": project_id,
        "user_id": user.user_id,
        "deployment_url": deployment_url,
        "status": "deploying",
        "logs": [
            f"[{datetime.now().strftime('%H:%M:%S')}] Starting deployment...",
            f"[{datetime.now().strftime('%H:%M:%S')}] Building project...",
            f"[{datetime.now().strftime('%H:%M:%S')}] Installing dependencies...",
        ],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.deployments.insert_one(deployment_doc)
    
    # Update project
    await db.projects.update_one(
        {"project_id": project_id},
        {"$set": {
            "status": "deploying",
            "deployment_url": deployment_url,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    await log_activity(user.user_id, "deployment_started", {"project_id": project_id})
    
    # Simulate async deployment completion
    asyncio.create_task(complete_deployment(deployment_id, project_id))
    
    return {
        "deployment_id": deployment_id,
        "deployment_url": deployment_url,
        "status": "deploying"
    }

async def complete_deployment(deployment_id: str, project_id: str):
    """Simulate deployment completion after delay"""
    await asyncio.sleep(5)  # Simulate deployment time
    
    # Update deployment status
    now = datetime.now()
    await db.deployments.update_one(
        {"deployment_id": deployment_id},
        {"$set": {
            "status": "deployed",
            "logs": [
                f"[{now.strftime('%H:%M:%S')}] Starting deployment...",
                f"[{now.strftime('%H:%M:%S')}] Building project...",
                f"[{now.strftime('%H:%M:%S')}] Installing dependencies...",
                f"[{now.strftime('%H:%M:%S')}] Running tests...",
                f"[{now.strftime('%H:%M:%S')}] Deploying to edge network...",
                f"[{now.strftime('%H:%M:%S')}] Deployment successful!",
            ]
        }}
    )
    
    # Update project
    await db.projects.update_one(
        {"project_id": project_id},
        {"$set": {"status": "deployed", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )

@api_router.get("/deploy/status/{deployment_id}")
async def get_deployment_status(deployment_id: str, request: Request):
    """Get deployment status"""
    user = await get_current_user(request)
    
    deployment = await db.deployments.find_one(
        {"deployment_id": deployment_id, "user_id": user.user_id},
        {"_id": 0}
    )
    
    if not deployment:
        raise HTTPException(status_code=404, detail="Deployment not found")
    
    return deployment

@api_router.get("/deployments")
async def get_deployments(request: Request):
    """Get all deployments for current user"""
    user = await get_current_user(request)
    
    deployments = await db.deployments.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    
    return deployments

# ======================= ADMIN ROUTES =======================

@api_router.get("/admin/stats")
async def get_admin_stats(request: Request):
    """Get admin dashboard statistics"""
    await get_admin_user(request)
    
    total_users = await db.users.count_documents({})
    total_projects = await db.projects.count_documents({})
    active_deployments = await db.deployments.count_documents({"status": "deployed"})
    unread_messages = await db.contact_messages.count_documents({"is_read": False})
    
    # Recent activity
    recent_logs = await db.activity_logs.find(
        {},
        {"_id": 0}
    ).sort("timestamp", -1).limit(20).to_list(20)
    
    return {
        "total_users": total_users,
        "total_projects": total_projects,
        "active_deployments": active_deployments,
        "unread_messages": unread_messages,
        "recent_activity": recent_logs
    }

@api_router.get("/admin/users")
async def get_all_users(request: Request):
    """Get all users (admin only)"""
    await get_admin_user(request)
    
    users = await db.users.find({}, {"_id": 0}).to_list(1000)
    return users

@api_router.put("/admin/users/{user_id}")
async def update_user(user_id: str, updates: Dict, request: Request):
    """Update user (admin only)"""
    admin = await get_admin_user(request)
    
    allowed_fields = ["role", "is_suspended"]
    update_data = {k: v for k, v in updates.items() if k in allowed_fields}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    
    result = await db.users.update_one(
        {"user_id": user_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    await log_activity(admin.user_id, "admin_user_updated", {"target_user": user_id, "updates": update_data})
    
    updated = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return updated

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, request: Request):
    """Delete user (admin only)"""
    admin = await get_admin_user(request)
    
    # Don't allow self-deletion
    if user_id == admin.user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    
    result = await db.users.delete_one({"user_id": user_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Clean up user data
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.projects.delete_many({"user_id": user_id})
    await db.activity_logs.delete_many({"user_id": user_id})
    
    await log_activity(admin.user_id, "admin_user_deleted", {"deleted_user": user_id})
    
    return {"message": "User deleted"}

@api_router.get("/admin/projects")
async def get_all_projects(request: Request):
    """Get all projects (admin only)"""
    await get_admin_user(request)
    
    projects = await db.projects.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return projects

@api_router.get("/admin/messages")
async def get_all_messages(request: Request):
    """Get all contact messages (admin only)"""
    await get_admin_user(request)
    
    messages = await db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return messages

@api_router.put("/admin/messages/{message_id}")
async def mark_message_read(message_id: str, request: Request):
    """Mark message as read (admin only)"""
    await get_admin_user(request)
    
    result = await db.contact_messages.update_one(
        {"message_id": message_id},
        {"$set": {"is_read": True}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Message not found")
    
    return {"message": "Marked as read"}

@api_router.get("/admin/activity")
async def get_activity_logs(request: Request, limit: int = 100):
    """Get activity logs (admin only)"""
    await get_admin_user(request)
    
    logs = await db.activity_logs.find(
        {},
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return logs

# ======================= CONTACT ROUTES =======================

@api_router.post("/contact")
async def submit_contact(message: ContactMessageCreate):
    """Submit a contact message"""
    message_doc = {
        "message_id": f"msg_{uuid.uuid4().hex[:12]}",
        "name": message.name,
        "email": message.email,
        "message": message.message,
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.contact_messages.insert_one(message_doc)
    
    return {"message": "Message sent successfully", "message_id": message_doc["message_id"]}

# ======================= UTILITY ROUTES =======================

@api_router.get("/")
async def root():
    return {"message": "ROCKER API - From Prompt to Production"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
