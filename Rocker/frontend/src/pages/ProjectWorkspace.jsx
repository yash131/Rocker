import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Editor from "@monaco-editor/react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ScrollArea } from "../components/ui/scroll-area";
import { Textarea } from "../components/ui/textarea";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "../components/ui/resizable";
import {
  ArrowLeft, Save, Play, Rocket, Download,
  FileCode, Folder, ChevronRight, ChevronDown,
  RefreshCw, Send, Loader2, ExternalLink, 
  MessageSquare, X, Copy, Check, Eye, Monitor
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { API, useAuth } from "../App";

// ROCKER Logo
const RockerLogo = ({ className = "" }) => (
  <svg viewBox="0 0 50 50" className={className} fill="none">
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#5B21B6" />
      </linearGradient>
    </defs>
    <path
      d="M15 10 L35 10 C40 10 43 15 40 22 L32 35 L38 42 L28 42 L22 33 L18 42 L10 42 L20 22 L15 10 Z"
      fill="url(#logoGradient)"
    />
    <circle cx="28" cy="18" r="3" fill="#E2E8F0" opacity="0.9" />
  </svg>
);

// File Tree Component
const FileTree = ({ files, selectedFile, onSelect }) => {
  const [expanded, setExpanded] = useState({});

  // Group files by directory
  const fileTree = {};
  files.forEach(file => {
    const parts = file.file_path.split("/");
    let current = fileTree;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        current[part] = file;
      } else {
        if (!current[part]) current[part] = {};
        current = current[part];
      }
    });
  });

  const renderTree = (node, path = "", level = 0) => {
    return Object.entries(node).map(([name, value]) => {
      const fullPath = path ? `${path}/${name}` : name;
      const isFile = value.file_id;
      const isExpanded = expanded[fullPath];

      if (isFile) {
        return (
          <button
            key={fullPath}
            onClick={() => onSelect(value)}
            className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded transition-colors ${
              selectedFile?.file_id === value.file_id
                ? "bg-[#00FF9C]/10 text-[#00FF9C]"
                : "text-[#94A3B8] hover:bg-white/5 hover:text-white"
            }`}
            style={{ paddingLeft: `${(level + 1) * 12}px` }}
            data-testid={`file-${value.file_id}`}
          >
            <FileCode className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{name}</span>
          </button>
        );
      }

      return (
        <div key={fullPath}>
          <button
            onClick={() => setExpanded(prev => ({ ...prev, [fullPath]: !prev[fullPath] }))}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[#94A3B8] hover:bg-white/5 hover:text-white rounded transition-colors"
            style={{ paddingLeft: `${level * 12}px` }}
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 flex-shrink-0" />
            )}
            <Folder className="w-4 h-4 flex-shrink-0 text-[#FFD60A]" />
            <span className="truncate">{name}</span>
          </button>
          {isExpanded && renderTree(value, fullPath, level + 1)}
        </div>
      );
    });
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-2">
        {files.length === 0 ? (
          <p className="text-sm text-[#94A3B8] p-4 text-center">No files yet</p>
        ) : (
          renderTree(fileTree)
        )}
      </div>
    </ScrollArea>
  );
};

// Chat Panel Component
const ChatPanel = ({ projectId, onClose }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage = message;
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setMessage("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API}/ai/update`,
        { project_id: projectId, instruction: userMessage },
        { withCredentials: true }
      );

      setMessages(prev => [...prev, { role: "assistant", content: response.data.update_result }]);
    } catch (error) {
      toast.error("Failed to get AI response");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#02100E]">
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#00FF9C]" />
          AI Chat
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-[#94A3B8]">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <p className="text-sm text-[#94A3B8] text-center">
              Ask AI to modify your code
            </p>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg ${
                msg.role === "user"
                  ? "bg-[#1A0F2E] ml-8"
                  : "bg-[#06211E] mr-8"
              }`}
            >
              <p className="text-sm text-white whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">AI is thinking...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask AI to modify your code..."
            className="input-default min-h-[80px] resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            data-testid="chat-input"
          />
        </div>
        <Button
          className="w-full mt-2 btn-primary"
          onClick={handleSend}
          disabled={isLoading || !message.trim()}
          data-testid="send-chat-btn"
        >
          <Send className="w-4 h-4 mr-2" />
          Send
        </Button>
      </div>
    </div>
  );
};

const ProjectWorkspace = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editorContent, setEditorContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [deploymentStatus, setDeploymentStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Generate preview HTML from files
  const generatePreviewHtml = () => {
    const htmlFile = files.find(f => f.file_path.endsWith('.html') || f.file_path.endsWith('.htm'));
    const jsxFile = files.find(f => f.file_path.endsWith('.jsx') || f.file_path.endsWith('.js'));
    const cssFile = files.find(f => f.file_path.endsWith('.css'));
    
    let previewContent = '';
    
    if (htmlFile) {
      previewContent = htmlFile.file_content;
    } else if (jsxFile) {
      // Create a simple preview for React components
      previewContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview - ${project?.project_name || 'Project'}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { background: #09090B; color: #FAFAFA; font-family: 'Inter', sans-serif; padding: 2rem; }
    .preview-container { max-width: 1200px; margin: 0 auto; }
    .file-preview { background: #18181B; border: 1px solid rgba(168,85,247,0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; }
    .file-name { color: #A855F7; font-size: 0.875rem; margin-bottom: 0.75rem; font-family: monospace; }
    pre { background: #09090B; padding: 1rem; border-radius: 8px; overflow-x: auto; font-size: 0.8rem; }
    code { color: #C084FC; }
    h1 { font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem; }
    .badge { display: inline-block; background: rgba(168,85,247,0.2); color: #A855F7; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="preview-container">
    <span class="badge">🚀 ROCKER Preview</span>
    <h1>${project?.project_name || 'Your Project'}</h1>
    <p style="color: #A1A1AA; margin-bottom: 2rem;">Generated ${files.length} files</p>
    ${files.slice(0, 5).map(f => `
      <div class="file-preview">
        <div class="file-name">📄 ${f.file_path}</div>
        <pre><code>${f.file_content.replace(/</g, '&lt;').replace(/>/g, '&gt;').slice(0, 500)}${f.file_content.length > 500 ? '\n...' : ''}</code></pre>
      </div>
    `).join('')}
  </div>
</body>
</html>`;
    }
    
    return previewContent;
  };

  useEffect(() => {
    fetchProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const response = await axios.get(`${API}/projects/${projectId}`, {
        withCredentials: true,
      });
      setProject(response.data);
      setFiles(response.data.files || []);
      
      // Select first file
      if (response.data.files?.length > 0) {
        setSelectedFile(response.data.files[0]);
        setEditorContent(response.data.files[0].file_content);
      }
    } catch (error) {
      toast.error("Failed to load project");
      navigate("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setEditorContent(file.file_content);
  };

  const handleSave = async () => {
    if (!selectedFile) return;

    setIsSaving(true);
    try {
      await axios.post(
        `${API}/projects/${projectId}/files`,
        {
          file_path: selectedFile.file_path,
          file_name: selectedFile.file_name,
          file_content: editorContent,
        },
        { withCredentials: true }
      );

      // Update local state
      setFiles(files.map(f => 
        f.file_id === selectedFile.file_id 
          ? { ...f, file_content: editorContent }
          : f
      ));
      setSelectedFile({ ...selectedFile, file_content: editorContent });

      toast.success("File saved");
    } catch (error) {
      toast.error("Failed to save file");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    setDeploymentStatus("deploying");

    try {
      const response = await axios.post(
        `${API}/deploy`,
        { project_id: projectId },
        { withCredentials: true }
      );

      // Poll for deployment status
      const checkStatus = setInterval(async () => {
        try {
          const statusRes = await axios.get(
            `${API}/deploy/status/${response.data.deployment_id}`,
            { withCredentials: true }
          );

          if (statusRes.data.status === "deployed") {
            clearInterval(checkStatus);
            setDeploymentStatus("deployed");
            setProject(prev => ({
              ...prev,
              status: "deployed",
              deployment_url: statusRes.data.deployment_url
            }));
            toast.success("Deployment successful!");
            setIsDeploying(false);
          }
        } catch {
          clearInterval(checkStatus);
          setIsDeploying(false);
        }
      }, 2000);

    } catch (error) {
      toast.error("Deployment failed");
      setDeploymentStatus("error");
      setIsDeploying(false);
    }
  };

  const handleDownloadZip = () => {
    // Create a simple text representation of files
    const content = files.map(f => `// ${f.file_path}\n${f.file_content}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project?.project_name || "project"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Files downloaded");
  };

  const handleCopyUrl = () => {
    if (project?.deployment_url) {
      navigator.clipboard.writeText(project.deployment_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getLanguage = (filename) => {
    const ext = filename?.split(".").pop()?.toLowerCase();
    const langMap = {
      js: "javascript",
      jsx: "javascript",
      ts: "typescript",
      tsx: "typescript",
      py: "python",
      html: "html",
      css: "css",
      json: "json",
      md: "markdown",
    };
    return langMap[ext] || "plaintext";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#041C18] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00FF9C] animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#041C18]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#06211E]/80 backdrop-blur-xl px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="text-[#94A3B8] hover:text-white"
              onClick={() => navigate("/dashboard")}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <div className="border-l border-white/10 pl-4">
              <h1 className="text-lg font-semibold text-white truncate max-w-[300px]">
                {project?.project_name}
              </h1>
            </div>
            <Badge
              className={`${
                project?.status === "deployed"
                  ? "status-deployed"
                  : project?.status === "deploying"
                  ? "status-deploying"
                  : "bg-[#94A3B8]/20 text-[#94A3B8] border-[#94A3B8]/30"
              } border`}
            >
              {project?.status || "Draft"}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="btn-ghost"
              onClick={() => setShowPreview(!showPreview)}
              data-testid="toggle-preview-btn"
            >
              <Monitor className="w-4 h-4 mr-2" />
              {showPreview ? "Hide Preview" : "Preview"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="btn-ghost"
              onClick={() => setShowChat(!showChat)}
              data-testid="toggle-chat-btn"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              AI Chat
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="btn-ghost"
              onClick={handleDownloadZip}
              data-testid="download-btn"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="btn-secondary"
              onClick={handleSave}
              disabled={isSaving || !selectedFile}
              data-testid="save-btn"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </Button>
            <Button
              size="sm"
              className="btn-primary"
              onClick={handleDeploy}
              disabled={isDeploying}
              data-testid="deploy-btn"
            >
              {isDeploying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deploying...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 mr-2" />
                  Deploy
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Deployment URL Banner */}
        {project?.deployment_url && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-3 rounded-lg bg-[#00FF9C]/10 border border-[#00FF9C]/30 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#00FF9C] animate-pulse" />
              <span className="text-sm text-[#00FF9C]">Live at:</span>
              <code className="text-sm text-white">{project.deployment_url}</code>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyUrl}
                className="text-[#00FF9C]"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(project.deployment_url, "_blank")}
                className="text-[#00FF9C]"
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* File Explorer */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full bg-[#06211E]/50 border-r border-white/10">
              <div className="p-3 border-b border-white/10">
                <h3 className="text-sm font-medium text-white flex items-center gap-2">
                  <Folder className="w-4 h-4 text-[#FFD60A]" />
                  Files
                </h3>
              </div>
              <FileTree
                files={files}
                selectedFile={selectedFile}
                onSelect={handleFileSelect}
              />
            </div>
          </ResizablePanel>

          <ResizableHandle className="w-1 bg-white/5 hover:bg-[#00FF9C]/30 transition-colors" />

          {/* Code Editor */}
          <ResizablePanel defaultSize={showChat ? 55 : 80}>
            <div className="h-full flex flex-col">
              {/* Tab Bar */}
              {selectedFile && (
                <div className="bg-[#02100E] border-b border-white/10 px-4 py-2">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-[#00FF9C]" />
                    <span className="text-sm text-white">{selectedFile.file_path}</span>
                  </div>
                </div>
              )}

              {/* Editor */}
              <div className="flex-1 monaco-container">
                {selectedFile ? (
                  <Editor
                    height="100%"
                    language={getLanguage(selectedFile?.file_name)}
                    value={editorContent}
                    onChange={(value) => setEditorContent(value || "")}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', monospace",
                      lineNumbers: "on",
                      roundedSelection: true,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      padding: { top: 16 },
                    }}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-[#94A3B8]">
                    <div className="text-center">
                      <FileCode className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Select a file to edit</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>

          {/* Chat Panel */}
          {showChat && (
            <>
              <ResizableHandle className="w-1 bg-white/5 hover:bg-[#A855F7]/30 transition-colors" />
              <ResizablePanel defaultSize={25} minSize={20} maxSize={40}>
                <ChatPanel projectId={projectId} onClose={() => setShowChat(false)} />
              </ResizablePanel>
            </>
          )}

          {/* Preview Panel */}
          {showPreview && (
            <>
              <ResizableHandle className="w-1 bg-white/5 hover:bg-[#A855F7]/30 transition-colors" />
              <ResizablePanel defaultSize={40} minSize={30} maxSize={60}>
                <div className="h-full bg-[#09090B] flex flex-col">
                  <div className="flex items-center justify-between p-4 border-b border-[#A855F7]/20">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-[#A855F7]" />
                      Live Preview
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setShowPreview(false)} className="text-[#A1A1AA]">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex-1 p-2">
                    <iframe
                      srcDoc={generatePreviewHtml()}
                      className="w-full h-full rounded-lg border border-[#A855F7]/20"
                      title="Preview"
                      sandbox="allow-scripts"
                    />
                  </div>
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default ProjectWorkspace;
