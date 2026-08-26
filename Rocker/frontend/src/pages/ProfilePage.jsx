import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import {
  ArrowLeft, User, Mail, Calendar, LogOut,
  Save, Loader2, Crown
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

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      navigate("/login", { replace: true });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  return (
    <div className="min-h-screen bg-[#041C18]">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#06211E]/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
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
          </div>
          <Link to="/" className="flex items-center gap-2">
            <RockerLogo className="w-8 h-8" />
            <span className="text-xl font-bold text-white">ROCKER</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Profile Header */}
          <div className="text-center mb-12">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#00FF9C] to-[#7C3AED] p-1">
              <div className="w-full h-full rounded-full bg-[#041C18] flex items-center justify-center overflow-hidden">
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white">
                    {user?.name?.charAt(0) || "U"}
                  </span>
                )}
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">{user?.name}</h1>
            <p className="text-[#94A3B8]">{user?.email}</p>
            {user?.role === "admin" && (
              <Badge className="mt-2 bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30">
                <Crown className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account Info */}
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-[#00FF9C]" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm text-[#94A3B8] mb-1">Name</label>
                  <div className="p-3 rounded-lg bg-[#041C18] border border-white/10 text-white">
                    {user?.name || "N/A"}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[#94A3B8] mb-1">Email</label>
                  <div className="p-3 rounded-lg bg-[#041C18] border border-white/10 text-white flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#94A3B8]" />
                    {user?.email || "N/A"}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[#94A3B8] mb-1">Member Since</label>
                  <div className="p-3 rounded-lg bg-[#041C18] border border-white/10 text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#94A3B8]" />
                    {formatDate(user?.created_at)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Plan Info */}
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#7C3AED]" />
                  Your Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-6 rounded-xl bg-gradient-to-br from-[#1A0F2E] to-[#041C18] border border-[#7C3AED]/30 mb-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white">Starter</h3>
                      <p className="text-[#94A3B8]">Free Plan</p>
                    </div>
                    <Badge className="bg-[#00FF9C]/20 text-[#00FF9C] border-[#00FF9C]/30">
                      Active
                    </Badge>
                  </div>
                  <ul className="space-y-2 text-sm text-[#94A3B8]">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00FF9C]" />
                      5 projects per month
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00FF9C]" />
                      Basic AI generation
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00FF9C]" />
                      1GB storage
                    </li>
                  </ul>
                </div>
                <Button className="w-full btn-primary" data-testid="upgrade-btn">
                  Upgrade to Pro
                </Button>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="bg-[#06211E]/50 border-[#FF3B30]/20 md:col-span-2">
              <CardHeader>
                <CardTitle className="text-white">Account Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                <Button
                  variant="outline"
                  className="border-[#FF3B30]/50 text-[#FF3B30] hover:bg-[#FF3B30]/10"
                  onClick={handleLogout}
                  data-testid="logout-btn"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default ProfilePage;
