import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { 
  Zap, Code, Rocket, Shield, 
  ArrowRight, ChevronRight, Sparkles,
  Terminal, Database, Cloud, Play
} from "lucide-react";

// ROCKER Logo Component - Purple gradient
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

// Animated Background with floating orbs
const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Large gradient orbs */}
      <motion.div 
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)",
          top: "10%",
          left: "20%",
        }}
        animate={{
          x: [0, 50, 0],
          y: [0, 30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div 
        className="absolute w-[500px] h-[500px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)",
          bottom: "10%",
          right: "10%",
        }}
        animate={{
          x: [0, -40, 0],
          y: [0, -40, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Floating particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-[#A855F7]/40"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// Feature Card Component with hover animations
const FeatureCard = ({ icon: Icon, title, description, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    viewport={{ once: true }}
    whileHover={{ y: -8, transition: { duration: 0.3 } }}
    className="group cursor-pointer"
  >
    <div className="bg-[#18181B]/60 border border-[#A855F7]/20 rounded-2xl p-6 h-full transition-all duration-500 hover:border-[#A855F7]/50 hover:bg-[#18181B]/80 backdrop-blur-sm">
      <motion.div 
        className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#A855F7]/20 to-[#581C87]/20 flex items-center justify-center mb-5 border border-[#A855F7]/30"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Icon className="w-7 h-7 text-[#A855F7]" />
      </motion.div>
      <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-[#C084FC] transition-colors duration-300">
        {title}
      </h3>
      <p className="text-[#A1A1AA] text-sm leading-relaxed">{description}</p>
    </div>
  </motion.div>
);

// Pricing Card Component
const PricingCard = ({ name, price, features, popular, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.15 }}
    viewport={{ once: true }}
    whileHover={{ y: -8 }}
    className={`relative rounded-2xl p-8 backdrop-blur-sm ${
      popular
        ? "bg-gradient-to-b from-[#581C87]/40 to-[#18181B]/80 border-2 border-[#A855F7]/50"
        : "bg-[#18181B]/60 border border-[#A855F7]/20"
    }`}
  >
    {popular && (
      <motion.div 
        className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white text-xs font-bold rounded-full"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.3 }}
      >
        MOST POPULAR
      </motion.div>
    )}
    <h3 className="text-xl font-bold text-white mb-2">{name}</h3>
    <div className="flex items-baseline mb-6">
      <span className="text-5xl font-bold text-[#A855F7]">${price}</span>
      <span className="text-[#A1A1AA] ml-2">/month</span>
    </div>
    <ul className="space-y-4 mb-8">
      {features.map((feature, i) => (
        <motion.li 
          key={i} 
          className="flex items-center text-sm text-[#A1A1AA]"
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 + i * 0.05 }}
        >
          <Sparkles className="w-4 h-4 text-[#A855F7] mr-3 flex-shrink-0" />
          {feature}
        </motion.li>
      ))}
    </ul>
    <Button
      className={`w-full ${popular ? "btn-primary" : "btn-secondary"}`}
      data-testid={`pricing-${name.toLowerCase()}-btn`}
    >
      Get Started
    </Button>
  </motion.div>
);

// How It Works Step with line connector
const HowItWorksStep = ({ number, title, description, index, isLast }) => (
  <motion.div
    initial={{ opacity: 0, x: -30 }}
    whileInView={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5, delay: index * 0.15 }}
    viewport={{ once: true }}
    className="relative flex gap-6"
  >
    {/* Connector line */}
    {!isLast && (
      <div className="absolute left-6 top-14 w-0.5 h-[calc(100%+2rem)] bg-gradient-to-b from-[#A855F7] to-transparent" />
    )}
    
    <motion.div 
      className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-[#18181B] border-2 border-[#A855F7] flex items-center justify-center"
      whileHover={{ scale: 1.1 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <span className="text-[#A855F7] font-bold">{number}</span>
    </motion.div>
    <div className="pb-12">
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-[#A1A1AA]">{description}</p>
    </div>
  </motion.div>
);

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Terminal,
      title: "Natural Language to Code",
      description: "Describe your app in plain English. Our AI agents understand your vision and translate it into production-ready code."
    },
    {
      icon: Code,
      title: "Multi-Agent AI System",
      description: "Six specialized AI agents work together: Planner, Architect, Code Generator, Debug, Deployment, and Optimization."
    },
    {
      icon: Database,
      title: "Full-Stack Generation",
      description: "Generate complete applications with frontend, backend, database schemas, and API endpoints in minutes."
    },
    {
      icon: Cloud,
      title: "One-Click Deploy",
      description: "Deploy your generated application instantly to the cloud with automatic scaling and SSL certificates."
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Built-in security best practices, input validation, authentication, and secure code patterns."
    },
    {
      icon: Zap,
      title: "Real-time Collaboration",
      description: "Edit your code with AI assistance. Chat to modify, debug, and enhance your application on the fly."
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: 0,
      features: ["5 projects/month", "Basic AI generation", "Community support", "1GB storage"],
      popular: false
    },
    {
      name: "Pro",
      price: 29,
      features: ["Unlimited projects", "Advanced AI agents", "Priority support", "50GB storage", "Custom domains"],
      popular: true
    },
    {
      name: "Enterprise",
      price: 99,
      features: ["Everything in Pro", "Dedicated support", "Custom integrations", "SLA guarantee", "Team collaboration"],
      popular: false
    }
  ];

  const howItWorks = [
    { title: "Describe Your Vision", description: "Enter a natural language prompt describing the application you want to build." },
    { title: "AI Plans Architecture", description: "Our Planner and Architect agents analyze your prompt and create a detailed blueprint." },
    { title: "Code Generation", description: "The Code Generator creates production-ready files with best practices built in." },
    { title: "Review & Customize", description: "Use our integrated code editor to review, modify, and perfect your application." },
    { title: "Deploy to Cloud", description: "Click deploy and your app goes live instantly with a unique URL." }
  ];

  return (
    <div className="min-h-screen bg-[#09090B] overflow-x-hidden">
      <AnimatedBackground />
      
      {/* Navigation */}
      <motion.nav 
        className="fixed top-0 left-0 right-0 z-50 glass"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
            <motion.div whileHover={{ rotate: 10 }} transition={{ type: "spring" }}>
              <RockerLogo className="w-10 h-10" />
            </motion.div>
            <span className="text-2xl font-bold text-white">ROCKER</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-[#A1A1AA] hover:text-white transition-colors duration-300">Features</a>
            <a href="#how-it-works" className="text-[#A1A1AA] hover:text-white transition-colors duration-300">How it Works</a>
            <a href="#pricing" className="text-[#A1A1AA] hover:text-white transition-colors duration-300">Pricing</a>
            <Link to="/contact" className="text-[#A1A1AA] hover:text-white transition-colors duration-300">Contact</Link>
          </div>
          
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              className="text-[#A1A1AA] hover:text-white"
              onClick={() => navigate("/login")}
              data-testid="nav-login-btn"
            >
              Log In
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                className="btn-primary hidden sm:flex"
                onClick={() => navigate("/login")}
                data-testid="nav-signup-btn"
              >
                Get Started <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.span 
              className="inline-flex items-center px-4 py-2 rounded-full bg-[#A855F7]/10 border border-[#A855F7]/30 text-sm text-[#A855F7] mb-8"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Powered by Multi-Agent AI
            </motion.span>
            
            <motion.h1 
              className="text-5xl sm:text-6xl lg:text-8xl font-black text-white mb-8 leading-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              From Prompt to
              <br />
              <span className="gradient-text">Production</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-[#A1A1AA] max-w-2xl mx-auto mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Transform your ideas into fully deployed applications using AI. 
              Describe what you want to build, and watch ROCKER generate, debug, 
              and deploy your code automatically.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  className="btn-primary text-lg px-10 py-7"
                  onClick={() => navigate("/login")}
                  data-testid="hero-start-btn"
                >
                  Start Building Free <Rocket className="w-5 h-5 ml-2" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="btn-secondary text-lg px-10 py-7"
                  data-testid="hero-demo-btn"
                >
                  <Play className="w-5 h-5 mr-2" /> Watch Demo
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
          
          {/* Hero Preview */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-20 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent z-10 pointer-events-none" />
            <motion.div 
              className="rounded-2xl overflow-hidden border border-[#A855F7]/30 glow-purple"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-[#18181B] p-4 flex items-center gap-2 border-b border-[#A855F7]/20">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  <div className="w-3 h-3 rounded-full bg-[#22C55E]" />
                </div>
                <span className="text-xs text-[#A1A1AA] ml-4 font-mono">ROCKER - Project Workspace</span>
              </div>
              <div className="bg-[#09090B] p-8 min-h-[320px] text-left">
                <div className="flex items-start gap-4 mb-4">
                  <motion.div 
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-[#A855F7] to-[#C084FC] flex items-center justify-center text-sm font-bold text-white"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    AI
                  </motion.div>
                  <div className="flex-1">
                    <p className="text-[#A1A1AA] text-sm mb-3">Building your e-commerce platform...</p>
                    <div className="space-y-3 font-mono text-sm">
                      <motion.p 
                        className="text-[#22C55E]"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1 }}
                      >
                        ✓ Created React frontend with Tailwind CSS
                      </motion.p>
                      <motion.p 
                        className="text-[#22C55E]"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.5 }}
                      >
                        ✓ Generated Express.js backend with MongoDB
                      </motion.p>
                      <motion.p 
                        className="text-[#22C55E]"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 2 }}
                      >
                        ✓ Implemented user authentication
                      </motion.p>
                      <motion.p 
                        className="text-[#A855F7]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ delay: 2.5, duration: 1.5, repeat: Infinity }}
                      >
                        → Generating product catalog API...
                      </motion.p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 md:py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Enterprise-Grade Features
            </h2>
            <p className="text-[#A1A1AA] text-lg max-w-2xl mx-auto">
              Everything you need to build, test, and deploy production applications
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <FeatureCard key={i} {...feature} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 md:py-32 bg-[#18181B]/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              How ROCKER Works
            </h2>
            <p className="text-[#A1A1AA] text-lg max-w-2xl mx-auto">
              Five simple steps from idea to deployed application
            </p>
          </motion.div>
          
          <div className="max-w-3xl mx-auto">
            {howItWorks.map((step, i) => (
              <HowItWorksStep 
                key={i} 
                number={i + 1} 
                title={step.title} 
                description={step.description}
                index={i}
                isLast={i === howItWorks.length - 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-[#A1A1AA] text-lg max-w-2xl mx-auto">
              Start free and scale as you grow
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <PricingCard key={i} {...plan} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="rounded-3xl p-12 md:p-16 bg-gradient-to-br from-[#581C87]/30 to-[#18181B]/80 border border-[#A855F7]/30 glow-purple"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              Ready to Build Something Amazing?
            </h2>
            <p className="text-[#A1A1AA] text-lg mb-10 max-w-2xl mx-auto">
              Join thousands of developers who are shipping faster with ROCKER.
              Start building for free today.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                size="lg" 
                className="btn-primary text-lg px-10 py-7"
                onClick={() => navigate("/login")}
                data-testid="cta-start-btn"
              >
                Start Building Now <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#A855F7]/10 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <RockerLogo className="w-8 h-8" />
              <span className="text-xl font-bold text-white">ROCKER</span>
            </div>
            
            <div className="flex flex-wrap gap-8 text-sm text-[#A1A1AA]">
              <Link to="/contact" className="hover:text-white transition-colors duration-300">Contact</Link>
              <a href="#" className="hover:text-white transition-colors duration-300">Privacy</a>
              <a href="#" className="hover:text-white transition-colors duration-300">Terms</a>
              <a href="#" className="hover:text-white transition-colors duration-300">Documentation</a>
            </div>
            
            <p className="text-sm text-[#A1A1AA]">
              © 2026 ROCKER. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
