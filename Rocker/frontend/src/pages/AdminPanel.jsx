import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  ArrowLeft, Users, FolderOpen, Rocket, Mail,
  MoreVertical, Trash2, Shield, ShieldOff,
  Activity, Eye, Clock, RefreshCw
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

// Stats Card
const StatsCard = ({ icon: Icon, label, value, color, subtext }) => (
  <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[#94A3B8]">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {subtext && <p className="text-xs text-[#94A3B8] mt-1">{subtext}</p>}
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const AdminPanel = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, projectsRes, messagesRes, logsRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { withCredentials: true }),
        axios.get(`${API}/admin/users`, { withCredentials: true }),
        axios.get(`${API}/admin/projects`, { withCredentials: true }),
        axios.get(`${API}/admin/messages`, { withCredentials: true }),
        axios.get(`${API}/admin/activity`, { withCredentials: true }),
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data);
      setProjects(projectsRes.data);
      setMessages(messagesRes.data);
      setActivityLogs(logsRes.data);
    } catch (error) {
      console.error("Admin fetch error:", error);
      toast.error("Failed to load admin data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      await axios.put(
        `${API}/admin/users/${userId}`,
        { role: newRole },
        { withCredentials: true }
      );
      setUsers(users.map(u => u.user_id === userId ? { ...u, role: newRole } : u));
      toast.success("User role updated");
    } catch (error) {
      toast.error("Failed to update user");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`${API}/admin/users/${userId}`, { withCredentials: true });
      setUsers(users.filter(u => u.user_id !== userId));
      toast.success("User deleted");
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const handleMarkMessageRead = async (messageId) => {
    try {
      await axios.put(
        `${API}/admin/messages/${messageId}`,
        {},
        { withCredentials: true }
      );
      setMessages(messages.map(m => m.message_id === messageId ? { ...m, is_read: true } : m));
    } catch (error) {
      toast.error("Failed to mark message as read");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#041C18] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-[#00FF9C] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#041C18]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#06211E]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className="text-[#94A3B8] hover:text-white"
              onClick={() => navigate("/dashboard")}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <div className="border-l border-white/10 pl-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#7C3AED]" />
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
            </div>
          </div>
          <Link to="/" className="flex items-center gap-2">
            <RockerLogo className="w-8 h-8" />
            <span className="text-xl font-bold text-white">ROCKER</span>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            icon={Users}
            label="Total Users"
            value={stats?.total_users || 0}
            color="bg-[#7C3AED]"
          />
          <StatsCard
            icon={FolderOpen}
            label="Total Projects"
            value={stats?.total_projects || 0}
            color="bg-[#00FF9C]"
          />
          <StatsCard
            icon={Rocket}
            label="Active Deployments"
            value={stats?.active_deployments || 0}
            color="bg-[#007AFF]"
          />
          <StatsCard
            icon={Mail}
            label="Unread Messages"
            value={stats?.unread_messages || 0}
            color="bg-[#FF3B30]"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-[#06211E]/50 border border-white/10 mb-6">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="projects" data-testid="tab-projects">Projects</TabsTrigger>
            <TabsTrigger value="messages" data-testid="tab-messages">Messages</TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity">Activity</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#00FF9C]" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                      {activityLogs.slice(0, 10).map((log) => (
                        <div
                          key={log.log_id}
                          className="flex items-start gap-3 p-3 rounded-lg bg-[#041C18] border border-white/5"
                        >
                          <div className="w-2 h-2 rounded-full bg-[#00FF9C] mt-2" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white">{log.action.replace(/_/g, " ")}</p>
                            <p className="text-xs text-[#94A3B8] truncate">
                              User: {log.user_id}
                            </p>
                            <p className="text-xs text-[#94A3B8]">
                              {formatDate(log.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Recent Messages */}
              <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Mail className="w-5 h-5 text-[#7C3AED]" />
                    Recent Messages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                      {messages.slice(0, 5).map((msg) => (
                        <div
                          key={msg.message_id}
                          className={`p-4 rounded-lg border ${
                            msg.is_read
                              ? "bg-[#041C18] border-white/5"
                              : "bg-[#1A0F2E]/30 border-[#7C3AED]/30"
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium text-white">{msg.name}</p>
                              <p className="text-xs text-[#94A3B8]">{msg.email}</p>
                            </div>
                            {!msg.is_read && (
                              <Badge className="bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30">
                                New
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-[#94A3B8] line-clamp-2">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-[#94A3B8]">User</TableHead>
                      <TableHead className="text-[#94A3B8]">Email</TableHead>
                      <TableHead className="text-[#94A3B8]">Role</TableHead>
                      <TableHead className="text-[#94A3B8]">Joined</TableHead>
                      <TableHead className="text-[#94A3B8]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.user_id} className="border-white/10">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00FF9C] to-[#7C3AED] flex items-center justify-center">
                              {u.picture ? (
                                <img src={u.picture} alt="" className="w-full h-full rounded-full object-cover" />
                              ) : (
                                <span className="text-xs font-bold text-white">
                                  {u.name?.charAt(0) || "U"}
                                </span>
                              )}
                            </div>
                            <span className="text-white font-medium">{u.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">{u.email}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              u.role === "admin"
                                ? "bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30"
                                : "bg-[#94A3B8]/20 text-[#94A3B8] border-[#94A3B8]/30"
                            }
                          >
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">
                          {formatDate(u.created_at)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-[#94A3B8]">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-[#06211E] border-white/10">
                              {u.role === "admin" ? (
                                <DropdownMenuItem
                                  onClick={() => handleUpdateUserRole(u.user_id, "user")}
                                  className="cursor-pointer"
                                >
                                  <ShieldOff className="w-4 h-4 mr-2" />
                                  Remove Admin
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => handleUpdateUserRole(u.user_id, "admin")}
                                  className="cursor-pointer"
                                >
                                  <Shield className="w-4 h-4 mr-2" />
                                  Make Admin
                                </DropdownMenuItem>
                              )}
                              {u.user_id !== user?.user_id && (
                                <DropdownMenuItem
                                  onClick={() => handleDeleteUser(u.user_id)}
                                  className="cursor-pointer text-red-400 focus:text-red-400"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete User
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects">
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-[#94A3B8]">Project</TableHead>
                      <TableHead className="text-[#94A3B8]">Owner</TableHead>
                      <TableHead className="text-[#94A3B8]">Status</TableHead>
                      <TableHead className="text-[#94A3B8]">Created</TableHead>
                      <TableHead className="text-[#94A3B8]">Prompt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((p) => (
                      <TableRow key={p.project_id} className="border-white/10">
                        <TableCell className="font-medium text-white">
                          {p.project_name}
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">{p.user_id}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              p.status === "deployed"
                                ? "status-deployed"
                                : p.status === "deploying"
                                ? "status-deploying"
                                : "bg-[#94A3B8]/20 text-[#94A3B8] border-[#94A3B8]/30"
                            }
                          >
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">
                          {formatDate(p.created_at)}
                        </TableCell>
                        <TableCell className="text-[#94A3B8] max-w-[200px] truncate">
                          {p.original_prompt}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.message_id}
                      className={`p-4 rounded-lg border ${
                        msg.is_read
                          ? "bg-[#041C18] border-white/10"
                          : "bg-[#1A0F2E]/30 border-[#7C3AED]/30"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-medium text-white">{msg.name}</p>
                          <p className="text-sm text-[#94A3B8]">{msg.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#94A3B8]">
                            {formatDate(msg.created_at)}
                          </span>
                          {!msg.is_read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkMessageRead(msg.message_id)}
                              className="text-[#00FF9C]"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="text-[#94A3B8]">{msg.message}</p>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="text-center text-[#94A3B8] py-8">No messages yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity">
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-[#94A3B8]">Action</TableHead>
                      <TableHead className="text-[#94A3B8]">User</TableHead>
                      <TableHead className="text-[#94A3B8]">Details</TableHead>
                      <TableHead className="text-[#94A3B8]">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activityLogs.map((log) => (
                      <TableRow key={log.log_id} className="border-white/10">
                        <TableCell className="font-medium text-white">
                          {log.action.replace(/_/g, " ")}
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">{log.user_id}</TableCell>
                        <TableCell className="text-[#94A3B8] max-w-[200px] truncate">
                          {log.details ? JSON.stringify(log.details) : "-"}
                        </TableCell>
                        <TableCell className="text-[#94A3B8]">
                          {formatDate(log.timestamp)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminPanel;
