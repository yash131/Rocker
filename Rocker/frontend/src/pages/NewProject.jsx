import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import {
  ArrowLeft, Sparkles, Loader2, Check, 
  Code, Database, Layout, Server, Rocket,
  ChevronRight, RefreshCw, Zap
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { API, useAuth } from "../App";

// ROCKER Logo - Purple theme
const RockerLogo = ({ className = "" }) => (
  <svg viewBox="0 0 50 50" className={className} fill="none">
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    <path
      d="M15 10 L35 10 C40 10 43 15 40 22 L32 35 L38 42 L28 42 L22 33 L18 42 L10 42 L20 22 L15 10 Z"
      fill="url(#logoGradient)"
    />
    <circle cx="28" cy="18" r="3" fill="#E2E8F0" opacity="0.9" />
  </svg>
);

// Demo code templates
const generateDemoCode = (prompt, projectName) => {
  const appName = projectName || "MyApp";
  const promptLower = prompt.toLowerCase();
  
  // Detect app type from prompt
  let appType = "general";
  if (promptLower.includes("todo") || promptLower.includes("task")) appType = "todo";
  else if (promptLower.includes("ecommerce") || promptLower.includes("shop") || promptLower.includes("store")) appType = "ecommerce";
  else if (promptLower.includes("blog") || promptLower.includes("post")) appType = "blog";
  else if (promptLower.includes("chat") || promptLower.includes("message")) appType = "chat";
  else if (promptLower.includes("dashboard") || promptLower.includes("analytics")) appType = "dashboard";

  const templates = {
    todo: {
      features: ["Task management", "Categories", "Due dates", "Priority levels", "Search & filter"],
      tech_stack: { frontend: "React + Tailwind CSS", backend: "Node.js + Express", database: "MongoDB", other: ["JWT Auth"] },
      pages: ["Home", "Tasks", "Categories", "Settings"],
      files: [
        { path: "src/App.jsx", content: `import React, { useState, useEffect } from 'react';
import { TaskList } from './components/TaskList';
import { AddTask } from './components/AddTask';

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');

  const addTask = (task) => {
    setTasks([...tasks, { ...task, id: Date.now(), completed: false }]);
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold mb-8">${appName}</h1>
      <AddTask onAdd={addTask} />
      <TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} filter={filter} />
    </div>
  );
}

export default App;`, language: "javascript" },
        { path: "src/components/TaskList.jsx", content: `import React from 'react';

export const TaskList = ({ tasks, onToggle, onDelete, filter }) => {
  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  return (
    <div className="space-y-4 mt-8">
      {filteredTasks.map(task => (
        <div key={task.id} className="flex items-center gap-4 p-4 bg-gray-800 rounded-lg">
          <input 
            type="checkbox" 
            checked={task.completed} 
            onChange={() => onToggle(task.id)}
            className="w-5 h-5"
          />
          <span className={task.completed ? 'line-through text-gray-500' : ''}>
            {task.title}
          </span>
          <button onClick={() => onDelete(task.id)} className="ml-auto text-red-500">
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};`, language: "javascript" },
        { path: "server/index.js", content: `const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let tasks = [];

app.get('/api/tasks', (req, res) => res.json(tasks));
app.post('/api/tasks', (req, res) => {
  const task = { id: Date.now(), ...req.body, completed: false };
  tasks.push(task);
  res.json(task);
});
app.put('/api/tasks/:id', (req, res) => {
  tasks = tasks.map(t => t.id === +req.params.id ? { ...t, ...req.body } : t);
  res.json({ success: true });
});
app.delete('/api/tasks/:id', (req, res) => {
  tasks = tasks.filter(t => t.id !== +req.params.id);
  res.json({ success: true });
});

app.listen(3001, () => console.log('Server running on port 3001'));`, language: "javascript" }
      ]
    },
    ecommerce: {
      features: ["Product catalog", "Shopping cart", "User authentication", "Checkout", "Order tracking"],
      tech_stack: { frontend: "React + Tailwind CSS", backend: "Node.js + Express", database: "MongoDB", other: ["Stripe Payments"] },
      pages: ["Home", "Products", "Cart", "Checkout", "Orders", "Profile"],
      files: [
        { path: "src/App.jsx", content: `import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProductList } from './pages/ProductList';
import { Cart } from './pages/Cart';
import { CartProvider } from './context/CartContext';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-900 text-white">
          <Navbar />
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/cart" element={<Cart />} />
          </Routes>
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;`, language: "javascript" },
        { path: "src/pages/ProductList.jsx", content: `import React from 'react';
import { useCart } from '../context/CartContext';

const products = [
  { id: 1, name: 'Product 1', price: 29.99, image: '/product1.jpg' },
  { id: 2, name: 'Product 2', price: 49.99, image: '/product2.jpg' },
  { id: 3, name: 'Product 3', price: 79.99, image: '/product3.jpg' },
];

export const ProductList = () => {
  const { addToCart } = useCart();
  
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Products</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-semibold">{product.name}</h3>
            <p className="text-purple-400 text-2xl my-4">\${product.price}</p>
            <button 
              onClick={() => addToCart(product)}
              className="w-full bg-purple-600 py-2 rounded-lg hover:bg-purple-700"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};`, language: "javascript" },
        { path: "src/context/CartContext.jsx", content: `import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, total }}>
      {children}
    </CartContext.Provider>
  );
};`, language: "javascript" }
      ]
    },
    dashboard: {
      features: ["Data visualization", "Charts & graphs", "Real-time updates", "Export reports", "User management"],
      tech_stack: { frontend: "React + Tailwind + Recharts", backend: "Node.js + Express", database: "MongoDB", other: ["WebSocket"] },
      pages: ["Overview", "Analytics", "Reports", "Users", "Settings"],
      files: [
        { path: "src/App.jsx", content: `import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      <Sidebar />
      <main className="flex-1 p-8">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;`, language: "javascript" },
        { path: "src/pages/Dashboard.jsx", content: `import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
];

export const Dashboard = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Users', value: '12,345' },
          { label: 'Revenue', value: '$54,321' },
          { label: 'Orders', value: '1,234' },
          { label: 'Growth', value: '+23%' },
        ].map((stat, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-6">
            <p className="text-gray-400">{stat.label}</p>
            <p className="text-3xl font-bold text-purple-400">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Analytics</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#A855F7" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};`, language: "javascript" },
        { path: "src/components/Sidebar.jsx", content: `import React from 'react';

export const Sidebar = () => {
  const menuItems = ['Overview', 'Analytics', 'Reports', 'Users', 'Settings'];
  
  return (
    <aside className="w-64 bg-gray-800 p-6">
      <h2 className="text-2xl font-bold text-purple-400 mb-8">Dashboard</h2>
      <nav className="space-y-2">
        {menuItems.map((item, i) => (
          <a 
            key={i} 
            href="#" 
            className="block px-4 py-3 rounded-lg hover:bg-purple-600/20 transition-colors"
          >
            {item}
          </a>
        ))}
      </nav>
    </aside>
  );
};`, language: "javascript" }
      ]
    },
    general: {
      features: ["User authentication", "CRUD operations", "Responsive design", "API integration", "Modern UI"],
      tech_stack: { frontend: "React + Tailwind CSS", backend: "Node.js + Express", database: "MongoDB", other: ["JWT Auth"] },
      pages: ["Home", "Features", "About", "Contact"],
      files: [
        { path: "src/App.jsx", content: `import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Features } from './pages/Features';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-900 text-white">
        <nav className="bg-gray-800 p-4">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold text-purple-400">${appName}</h1>
            <div className="space-x-6">
              <a href="/" className="hover:text-purple-400">Home</a>
              <a href="/features" className="hover:text-purple-400">Features</a>
            </div>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;`, language: "javascript" },
        { path: "src/pages/Home.jsx", content: `import React from 'react';

export const Home = () => {
  return (
    <div className="container mx-auto p-8">
      <div className="text-center py-20">
        <h1 className="text-5xl font-bold mb-6">
          Welcome to <span className="text-purple-400">${appName}</span>
        </h1>
        <p className="text-xl text-gray-400 mb-8">
          Built with ROCKER - From Prompt to Production
        </p>
        <button className="bg-purple-600 px-8 py-3 rounded-full text-lg font-semibold hover:bg-purple-700 transition-colors">
          Get Started
        </button>
      </div>
    </div>
  );
};`, language: "javascript" },
        { path: "server/index.js", content: `const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/data', (req, res) => {
  res.json({ message: 'Hello from ${appName} API!' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(\`Server running on port \${PORT}\`));`, language: "javascript" }
      ]
    }
  };

  const template = templates[appType] || templates.general;
  
  return {
    plan: {
      project_name: appName,
      description: prompt.slice(0, 200),
      features: template.features,
      tech_stack: template.tech_stack,
      pages: template.pages,
      complexity: "medium",
      estimated_files: template.files.length + 3
    },
    files: template.files
  };
};

// Step indicator component
const StepIndicator = ({ steps, currentStep }) => (
  <div className="flex items-center justify-center mb-8">
    {steps.map((step, index) => (
      <div key={index} className="flex items-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
            index < currentStep
              ? "bg-[#A855F7] text-white glow-purple"
              : index === currentStep
              ? "bg-[#581C87] text-white border-2 border-[#A855F7] animate-pulse-glow"
              : "bg-[#27272A] text-[#A1A1AA] border border-[#A855F7]/20"
          }`}
        >
          {index < currentStep ? <Check className="w-5 h-5" /> : index + 1}
        </motion.div>
        {index < steps.length - 1 && (
          <div
            className={`w-16 h-1 mx-2 rounded transition-all duration-500 ${
              index < currentStep ? "bg-[#A855F7]" : "bg-[#27272A]"
            }`}
          />
        )}
      </div>
    ))}
  </div>
);

// Agent card component with animations
const AgentCard = ({ name, status, icon: Icon, delay = 0 }) => {
  const statusStyles = {
    waiting: "border-[#A855F7]/20 text-[#A1A1AA] bg-[#18181B]",
    working: "border-[#A855F7] text-[#A855F7] bg-[#581C87]/20 animate-pulse",
    complete: "border-[#22C55E] text-[#22C55E] bg-[#22C55E]/10",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`p-4 rounded-lg border ${statusStyles[status]} transition-all duration-500`}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5" />
        <span className="font-medium">{name}</span>
        {status === "working" && <Loader2 className="w-4 h-4 animate-spin ml-auto" />}
        {status === "complete" && <Check className="w-4 h-4 ml-auto" />}
      </div>
    </motion.div>
  );
};

const NewProject = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [projectName, setProjectName] = useState("");
  const [plan, setPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [projectId, setProjectId] = useState(null);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [agentStatuses, setAgentStatuses] = useState({
    planner: "waiting",
    architect: "waiting",
    codeGen: "waiting",
    debug: "waiting",
    deploy: "waiting",
  });

  const steps = ["Describe", "Plan", "Generate", "Complete"];

  const handleGeneratePlan = async () => {
    if (!prompt.trim()) {
      toast.error("Please describe your application");
      return;
    }

    setIsGenerating(true);
    setAgentStatuses(prev => ({ ...prev, planner: "working" }));

    // Simulate agent working
    await new Promise(r => setTimeout(r, 1000));
    setAgentStatuses(prev => ({ ...prev, planner: "complete", architect: "working" }));
    
    await new Promise(r => setTimeout(r, 800));
    setAgentStatuses(prev => ({ ...prev, architect: "complete" }));

    try {
      // Create project in database
      const projectRes = await axios.post(
        `${API}/projects`,
        {
          project_name: projectName || `Project ${Date.now()}`,
          description: prompt.slice(0, 200),
          original_prompt: prompt,
        },
        { withCredentials: true }
      );
      setProjectId(projectRes.data.project_id);

      // Generate demo plan locally (no LLM needed)
      const demoData = generateDemoCode(prompt, projectName || projectRes.data.project_name);
      setPlan(demoData.plan);
      setGeneratedFiles(demoData.files);
      
      if (!projectName && demoData.plan.project_name) {
        setProjectName(demoData.plan.project_name);
      }

      setCurrentStep(1);
      toast.success("Plan generated successfully!");
    } catch (error) {
      console.error("Plan generation error:", error);
      toast.error("Failed to create project. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCode = async () => {
    setIsGenerating(true);
    setCurrentStep(2);
    setAgentStatuses(prev => ({ ...prev, codeGen: "working" }));
    setGenerationProgress(0);

    // Animate progress
    const steps = [15, 30, 45, 60, 75, 90, 100];
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 400));
      setGenerationProgress(steps[i]);
      
      if (steps[i] === 45) {
        setAgentStatuses(prev => ({ ...prev, codeGen: "complete", debug: "working" }));
      }
      if (steps[i] === 75) {
        setAgentStatuses(prev => ({ ...prev, debug: "complete" }));
      }
    }

    try {
      // Save generated files to database
      for (const file of generatedFiles) {
        await axios.post(
          `${API}/projects/${projectId}/files`,
          {
            file_path: file.path,
            file_name: file.path.split("/").pop(),
            file_content: file.content,
          },
          { withCredentials: true }
        );
      }

      // Update project status
      await axios.put(
        `${API}/projects/${projectId}`,
        { status: "generated" },
        { withCredentials: true }
      );

      toast.success("Code generated successfully!");
      setCurrentStep(3);
    } catch (error) {
      console.error("Code generation error:", error);
      toast.error("Failed to save generated code");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenWorkspace = () => {
    if (projectId) {
      navigate(`/project/${projectId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B]">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#A855F7]/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#581C87]/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-[#A855F7]/10 bg-[#18181B]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className="text-[#A1A1AA] hover:text-white"
              onClick={() => navigate("/dashboard")}
              data-testid="back-to-dashboard"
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

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-12">
        <StepIndicator steps={steps} currentStep={currentStep} />

        <AnimatePresence mode="wait">
          {/* Step 1: Describe */}
          {currentStep === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-8">
                <motion.h1 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl font-bold text-white mb-4"
                >
                  What do you want to build?
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-[#A1A1AA]"
                >
                  Describe your application in natural language. Be as detailed as possible.
                </motion.p>
              </div>

              <Card className="bg-[#18181B]/80 border-[#A855F7]/20 backdrop-blur-sm">
                <CardContent className="p-6 space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                      Project Name (optional)
                    </label>
                    <Input
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="My Awesome App"
                      className="input-default"
                      data-testid="project-name-input"
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-medium text-[#A1A1AA] mb-2">
                      Describe your application
                    </label>
                    <Textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Build a task management app with user authentication, project boards, drag-and-drop tasks, team collaboration, notifications, and a dashboard with analytics..."
                      className="input-default min-h-[200px] resize-none"
                      data-testid="prompt-input"
                    />
                  </motion.div>

                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex justify-end"
                  >
                    <Button
                      className="btn-primary"
                      onClick={handleGeneratePlan}
                      disabled={isGenerating || !prompt.trim()}
                      data-testid="generate-plan-btn"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Generate Plan
                        </>
                      )}
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>

              {/* AI Agents Status */}
              <div className="mt-8 grid grid-cols-2 md:grid-cols-5 gap-4">
                <AgentCard name="Planner" status={agentStatuses.planner} icon={Layout} delay={0.1} />
                <AgentCard name="Architect" status={agentStatuses.architect} icon={Database} delay={0.2} />
                <AgentCard name="Code Gen" status={agentStatuses.codeGen} icon={Code} delay={0.3} />
                <AgentCard name="Debug" status={agentStatuses.debug} icon={RefreshCw} delay={0.4} />
                <AgentCard name="Deploy" status={agentStatuses.deploy} icon={Rocket} delay={0.5} />
              </div>
            </motion.div>
          )}

          {/* Step 2: Plan Review */}
          {currentStep === 1 && plan && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-4">
                  Review Your Plan
                </h1>
                <p className="text-[#A1A1AA]">
                  Here's what our AI agents have planned for your application
                </p>
              </div>

              <Card className="bg-[#18181B]/80 border-[#A855F7]/20 mb-6 backdrop-blur-sm">
                <CardContent className="p-6">
                  {plan.project_name && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6"
                    >
                      <h2 className="text-2xl font-bold text-white mb-2">
                        {plan.project_name}
                      </h2>
                      <p className="text-[#A1A1AA]">{plan.description}</p>
                    </motion.div>
                  )}

                  {plan.features && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="mb-6"
                    >
                      <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-[#A855F7]" />
                        Features
                      </h3>
                      <ul className="space-y-2">
                        {plan.features.map((feature, i) => (
                          <motion.li 
                            key={i} 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + i * 0.05 }}
                            className="flex items-center text-[#A1A1AA]"
                          >
                            <Check className="w-4 h-4 text-[#A855F7] mr-2" />
                            {feature}
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  )}

                  {plan.tech_stack && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mb-6"
                    >
                      <h3 className="text-lg font-semibold text-white mb-3">Tech Stack</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(plan.tech_stack).map(([key, value], i) => (
                          <motion.div 
                            key={key} 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 + i * 0.05 }}
                            className="p-3 rounded-lg bg-[#09090B] border border-[#A855F7]/20"
                          >
                            <p className="text-xs text-[#A1A1AA] mb-1 capitalize">{key}</p>
                            <p className="text-sm text-white font-medium">{Array.isArray(value) ? value.join(", ") : value || "N/A"}</p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {plan.pages && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mb-6"
                    >
                      <h3 className="text-lg font-semibold text-white mb-3">Pages</h3>
                      <div className="flex flex-wrap gap-2">
                        {plan.pages.map((page, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 + i * 0.05 }}
                            className="px-3 py-1 rounded-full bg-[#581C87]/30 text-[#A855F7] text-sm border border-[#A855F7]/30"
                          >
                            {page}
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="p-4 rounded-lg bg-[#09090B] border border-[#A855F7]/20"
                  >
                    <p className="text-sm text-[#A1A1AA]">
                      Estimated Complexity: <span className="text-[#A855F7] font-bold capitalize">{plan.complexity}</span>
                      {plan.estimated_files && ` • ~${plan.estimated_files} files`}
                    </p>
                  </motion.div>
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  className="btn-secondary"
                  onClick={() => setCurrentStep(0)}
                  data-testid="back-to-prompt-btn"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Modify Prompt
                </Button>
                <Button
                  className="btn-primary"
                  onClick={handleGenerateCode}
                  data-testid="generate-code-btn"
                >
                  Generate Code
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Generating */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="text-center"
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-4">
                  Generating Your Application
                </h1>
                <p className="text-[#A1A1AA]">
                  Our AI agents are working together to build your app
                </p>
              </div>

              <Card className="bg-[#18181B]/80 border-[#A855F7]/20 mb-8 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-8">
                  <div className="w-24 h-24 mx-auto mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-[#A855F7]/20" />
                    <motion.div 
                      className="absolute inset-0 rounded-full border-4 border-[#A855F7] border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <div className="absolute inset-3 rounded-full bg-[#581C87]/30 flex items-center justify-center">
                      <Code className="w-8 h-8 text-[#A855F7]" />
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-[#A1A1AA] mb-2">
                      <span>Progress</span>
                      <span>{Math.round(generationProgress)}%</span>
                    </div>
                    <div className="h-2 bg-[#27272A] rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-[#A855F7] to-[#C084FC]"
                        initial={{ width: 0 }}
                        animate={{ width: `${generationProgress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>

                  <p className="text-[#A1A1AA] text-sm">
                    {generationProgress < 30
                      ? "Setting up project structure..."
                      : generationProgress < 60
                      ? "Generating components and pages..."
                      : generationProgress < 90
                      ? "Creating API endpoints..."
                      : "Finalizing your application..."}
                  </p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <AgentCard name="Planner" status="complete" icon={Layout} />
                <AgentCard name="Architect" status="complete" icon={Database} />
                <AgentCard name="Code Gen" status={agentStatuses.codeGen} icon={Code} />
                <AgentCard name="Debug" status={agentStatuses.debug} icon={RefreshCw} />
                <AgentCard name="Deploy" status={agentStatuses.deploy} icon={Rocket} />
              </div>
            </motion.div>
          )}

          {/* Step 4: Complete */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <motion.div 
                className="mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <motion.div 
                  className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#22C55E]/20 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                >
                  <Check className="w-10 h-10 text-[#22C55E]" />
                </motion.div>
                <h1 className="text-3xl font-bold text-white mb-4">
                  Your App is Ready!
                </h1>
                <p className="text-[#A1A1AA]">
                  Your application has been generated. Open the workspace to review and deploy.
                </p>
              </motion.div>

              <motion.div 
                className="flex justify-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Button
                  variant="outline"
                  className="btn-secondary"
                  onClick={() => navigate("/dashboard")}
                  data-testid="go-to-dashboard-btn"
                >
                  Go to Dashboard
                </Button>
                <Button
                  className="btn-primary"
                  onClick={handleOpenWorkspace}
                  data-testid="open-workspace-btn"
                >
                  <Rocket className="w-4 h-4 mr-2" />
                  Open Workspace
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default NewProject;
