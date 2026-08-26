import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Plus, FolderOpen, Rocket, Clock, MoreVertical,
  Trash2, ExternalLink, LogOut, User, Settings,
  LayoutDashboard, Activity, Shield, Zap
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { API, useAuth } from "../App";

// ROCKER Logo Component
const RockerLogo = ({ className = "" }) => (
  <svg viewBox="0 0 50 50" className={className} fill="none">
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    <path
      d="M15 10 L35 10 C40 10 43 15 40 22 L32 35 L38 42 L28 42 L22 33 L18 42 L10 42 L20 22 L15 10 Z"
      fill="url(#logoGradient)"
    />
    <circle cx="28" cy="18" r="3" fill="#FAFAFA" opacity="0.9" />
  </svg>
);

// Sidebar Component
const Sidebar = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      navigate("/login", { replace: true });
    }
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", active: true },
    { icon: FolderOpen, label: "Projects", path: "/dashboard" },
    { icon: Activity, label: "Activity", path: "/dashboard" },
  ];

  return (
    <aside className="sidebar w-64 min-h-screen flex flex-col bg-[#18181B]/90 backdrop-blur-xl border-r border-[#A855F7]/10">
      {/* Logo */}
      <div className="p-6 border-b border-[#A855F7]/10">
        <Link to="/" className="flex items-center gap-2" data-testid="sidebar-logo">
          <RockerLogo className="w-8 h-8" />
          <span className="text-xl font-bold text-white">ROCKER</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item, i) => (
            <motion.li 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  item.active
                    ? "bg-[#A855F7]/10 text-[#A855F7] border border-[#A855F7]/30"
                    : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            </motion.li>
          ))}
          
          {user?.role === "admin" && (
            <motion.li
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Link
                to="/admin"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#A1A1AA] hover:bg-white/5 hover:text-white transition-all duration-300"
                data-testid="nav-admin"
              >
                <Shield className="w-5 h-5" />
                Admin Panel
              </Link>
            </motion.li>
          )}
        </ul>

        <motion.div 
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            className="w-full btn-primary"
            onClick={() => navigate("/new-project")}
            data-testid="new-project-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </motion.div>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-[#A855F7]/10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button 
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
              data-testid="user-menu-btn"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#A855F7] to-[#C084FC] flex items-center justify-center">
                {user?.picture ? (
                  <img src={user.picture} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-white">
                    {user?.name?.charAt(0) || "U"}
                  </span>
                )}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-white truncate">{user?.name || "User"}</p>
                <p className="text-xs text-[#A1A1AA] truncate">{user?.email || ""}</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#18181B] border-[#A855F7]/20">
            <DropdownMenuItem 
              onClick={() => navigate("/profile")}
              className="cursor-pointer"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => navigate("/profile")}
              className="cursor-pointer"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#A855F7]/20" />
            <DropdownMenuItem 
              onClick={handleLogout}
              className="cursor-pointer text-red-400 focus:text-red-400"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

// Project Card Component
const ProjectCard = ({ project, onDelete, index }) => {
  const navigate = useNavigate();

  const getStatusBadge = (status) => {
    const statusMap = {
      created: { label: "Draft", class: "bg-[#A1A1AA]/20 text-[#A1A1AA] border-[#A1A1AA]/30" },
      planning: { label: "Planning", class: "bg-[#A855F7]/20 text-[#A855F7] border-[#A855F7]/30" },
      generating: { label: "Generating", class: "bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30" },
      generated: { label: "Ready", class: "bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/30" },
      deploying: { label: "Deploying", class: "bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30" },
      deployed: { label: "Live", class: "bg-[#22C55E]/20 text-[#22C55E] border-[#22C55E]/30" },
    };
    return statusMap[status] || statusMap.created;
  };

  const status = getStatusBadge(project.status);
  const createdDate = new Date(project.created_at).toLocaleDateString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <div className="bg-[#18181B]/80 border border-[#A855F7]/20 rounded-2xl p-6 transition-all duration-300 hover:border-[#A855F7]/40 hover:bg-[#18181B]">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white group-hover:text-[#C084FC] transition-colors truncate">
              {project.project_name}
            </h3>
            <p className="text-sm text-[#A1A1AA] mt-1 line-clamp-2">
              {project.description || project.original_prompt.slice(0, 100)}...
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-[#A1A1AA]" data-testid={`project-menu-${project.project_id}`}>
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-[#18181B] border-[#A855F7]/20">
              <DropdownMenuItem 
                onClick={() => navigate(`/project/${project.project_id}`)}
                className="cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Open
              </DropdownMenuItem>
              {project.deployment_url && (
                <DropdownMenuItem 
                  onClick={() => window.open(project.deployment_url, "_blank")}
                  className="cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Live
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-[#A855F7]/20" />
              <DropdownMenuItem 
                onClick={() => onDelete(project.project_id)}
                className="cursor-pointer text-red-400 focus:text-red-400"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-between mt-4">
          <Badge className={`${status.class} border px-2 py-1 text-xs`}>
            {status.label}
          </Badge>
          <div className="flex items-center text-xs text-[#A1A1AA]">
            <Clock className="w-3 h-3 mr-1" />
            {createdDate}
          </div>
        </div>

        <Button
          className="w-full mt-4 btn-secondary"
          onClick={() => navigate(`/project/${project.project_id}`)}
          data-testid={`open-project-${project.project_id}`}
        >
          Open Project
        </Button>
      </div>
    </motion.div>
  );
};

// Stats Card Component
const StatsCard = ({ icon: Icon, label, value, color, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    whileHover={{ scale: 1.02 }}
  >
    <Card className="bg-[#18181B]/80 border-[#A855F7]/20 hover:border-[#A855F7]/40 transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#A1A1AA]">{label}</p>
            <p className="text-3xl font-bold text-white mt-1">{value}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`, { withCredentials: true });
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
      toast.error("Failed to load projects");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await axios.delete(`${API}/projects/${projectId}`, { withCredentials: true });
      setProjects(projects.filter(p => p.project_id !== projectId));
      toast.success("Project deleted");
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error("Failed to delete project");
    }
  };

  const stats = [
    { icon: FolderOpen, label: "Total Projects", value: projects.length, color: "bg-[#A855F7]" },
    { icon: Rocket, label: "Deployed", value: projects.filter(p => p.status === "deployed").length, color: "bg-[#22C55E]" },
    { icon: Zap, label: "In Progress", value: projects.filter(p => ["generating", "planning"].includes(p.status)).length, color: "bg-[#F59E0B]" },
  ];

  return (
    <div className="flex min-h-screen bg-[#09090B]">
      <Sidebar user={user} />

      <main className="flex-1 p-8">
        {/* Header */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(" ")[0] || "Developer"}!
          </h1>
          <p className="text-[#A1A1AA]">
            Here's what's happening with your projects
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, i) => (
            <StatsCard key={i} {...stat} index={i} />
          ))}
        </div>

        {/* Projects Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Your Projects</h2>
            <Button
              className="btn-primary"
              onClick={() => navigate("/new-project")}
              data-testid="header-new-project-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#18181B]/80 border border-[#A855F7]/20 rounded-2xl p-6 animate-pulse">
                  <div className="h-6 bg-[#27272A] rounded mb-4 w-3/4" />
                  <div className="h-4 bg-[#27272A] rounded mb-2" />
                  <div className="h-4 bg-[#27272A] rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="bg-[#18181B]/80 border-[#A855F7]/20 border-dashed">
                <CardContent className="p-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                  >
                    <FolderOpen className="w-16 h-16 text-[#A1A1AA] mx-auto mb-4" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
                  <p className="text-[#A1A1AA] mb-6">
                    Create your first project and let AI build it for you
                  </p>
                  <Button
                    className="btn-primary"
                    onClick={() => navigate("/new-project")}
                    data-testid="empty-new-project-btn"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Project
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project, i) => (
                <ProjectCard
                  key={project.project_id}
                  project={project}
                  onDelete={handleDeleteProject}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
