# ROCKER - AI Software Engineering Platform

## Project Overview
ROCKER is an AI-powered autonomous software development platform that converts natural language prompts into full-stack applications.

**Tagline:** "From Prompt to Production"

## Architecture

### Tech Stack
- **Frontend:** React 18 + Tailwind CSS + Framer Motion + Monaco Editor
- **Backend:** FastAPI (Python) + Motor (MongoDB async driver)
- **Database:** MongoDB
- **Authentication:** Emergent Google OAuth (ROCKER-branded, no Emergent logo)
- **Styling:** Dark Black + Purple theme, glassmorphism, smooth animations

### Key Components
1. **Landing Page** - Hero, features, pricing, how-it-works
2. **Authentication** - Google OAuth via Emergent Auth
3. **Dashboard** - Project management, stats
4. **New Project Flow** - Prompt input → Plan → Generate → Complete
5. **Project Workspace** - Monaco code editor, file explorer, AI chat
6. **Admin Panel** - Users, projects, messages, activity logs
7. **Contact Page** - Contact form, FAQ

## User Personas

### Developer
- Wants to quickly prototype applications
- Describes app in natural language
- Reviews and customizes generated code
- Deploys with one click

### Admin
- Monitors platform usage
- Manages users and projects
- Reviews contact messages
- Tracks activity logs

## Core Requirements (Static)

### Must Have
- [x] Google OAuth authentication
- [x] Project CRUD operations
- [x] AI code generation (demo mode - generates templates based on prompt keywords)
- [x] Monaco code editor in workspace
- [x] Simulated deployment system
- [x] Admin panel with stats
- [x] Contact form with FAQ

### Design Requirements
- [x] Dark black (#09090B) + Purple (#A855F7) theme
- [x] No neon colors
- [x] Smooth animations (Framer Motion)
- [x] Glassmorphism effects
- [x] ROCKER branding (no Emergent visible)

## What's Been Implemented

### February 13, 2026
- Initial MVP build completed
- Dark black + purple theme implementation
- Demo code generation (generates todo, ecommerce, dashboard, blog, chat templates)
- Google OAuth integration (ROCKER-branded)
- Project management dashboard
- Project workspace with Monaco editor
- Admin panel with user/project management
- Contact page with FAQ
- Simulated deployment system

### Demo Code Templates
The AI generation uses local templates that detect app type from prompt keywords:
- **todo/task** → Task management app
- **ecommerce/shop/store** → E-commerce app
- **dashboard/analytics** → Dashboard app
- **blog/post** → Blog app
- **chat/message** → Chat app
- **general** → Basic React app

## Prioritized Backlog

### P0 (Critical)
- None currently

### P1 (High Priority)
- [ ] Real LLM integration when budget available (OpenAI GPT-5.2, Claude Sonnet 4.5, Gemini 3 Flash)
- [ ] Email notifications (Resend integration ready)
- [ ] Actual deployment to Vercel/AWS

### P2 (Medium Priority)
- [ ] Version history for projects
- [ ] Code diff comparison
- [ ] Download project as ZIP
- [ ] Clone project feature
- [ ] Live preview panel

### P3 (Nice to Have)
- [ ] Team collaboration
- [ ] Custom domains
- [ ] More code templates
- [ ] AI explain code feature

## API Endpoints

### Public
- `GET /api/` - Root
- `GET /api/health` - Health check
- `POST /api/contact` - Submit contact message

### Auth Required
- `POST /api/auth/session` - Exchange OAuth session
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Projects (Auth Required)
- `POST /api/projects` - Create project
- `GET /api/projects` - List user projects
- `GET /api/projects/{id}` - Get project details
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project
- `POST /api/projects/{id}/files` - Create/update file
- `GET /api/projects/{id}/files` - List files
- `DELETE /api/projects/{id}/files/{file_id}` - Delete file

### AI (Auth Required) - Currently Demo Mode
- `POST /api/ai/plan` - Generate plan
- `POST /api/ai/architect` - Generate architecture
- `POST /api/ai/generate` - Generate code
- `POST /api/ai/debug` - Debug code
- `POST /api/ai/update` - Update code
- `POST /api/ai/explain` - Explain code

### Deployment (Auth Required)
- `POST /api/deploy` - Deploy project (simulated)
- `GET /api/deploy/status/{id}` - Get deployment status
- `GET /api/deployments` - List deployments

### Admin (Admin Role Required)
- `GET /api/admin/stats` - Dashboard stats
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/{id}` - Update user
- `DELETE /api/admin/users/{id}` - Delete user
- `GET /api/admin/projects` - List all projects
- `GET /api/admin/messages` - List contact messages
- `PUT /api/admin/messages/{id}` - Mark message read
- `GET /api/admin/activity` - Activity logs

## Next Tasks
1. Add balance to Emergent LLM key for real AI generation
2. Set up Resend API key for email notifications
3. Implement version history
4. Add code download as ZIP
