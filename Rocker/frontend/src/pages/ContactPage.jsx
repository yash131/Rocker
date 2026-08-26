import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Card, CardContent } from "../components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import {
  ArrowLeft, Send, Mail, MessageSquare,
  HelpCircle, Check, Loader2
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { API } from "../App";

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

const faqs = [
  {
    question: "What is ROCKER?",
    answer: "ROCKER is an AI-powered autonomous software development platform that converts natural language prompts into full-stack deployed applications. It uses a multi-agent AI system including Planner, Architect, Code Generator, Debug, Deployment, and Optimization agents."
  },
  {
    question: "How does the AI code generation work?",
    answer: "Our multi-agent AI system analyzes your natural language prompt, creates a detailed architecture plan, generates production-ready code files, and even deploys your application. Each agent specializes in a different aspect of the development process."
  },
  {
    question: "What tech stacks are supported?",
    answer: "ROCKER can generate applications using various tech stacks including React, Next.js, Vue, Angular for frontend; Node.js, Python, Go for backend; and MongoDB, PostgreSQL, MySQL for databases."
  },
  {
    question: "Can I edit the generated code?",
    answer: "Yes! Our integrated Monaco code editor allows you to view, edit, and customize any generated code. You can also use the AI chat feature to request specific modifications."
  },
  {
    question: "How does deployment work?",
    answer: "With one click, ROCKER generates Docker configurations and deploys your application to the cloud. You'll receive a live URL where your application is accessible immediately."
  },
  {
    question: "Is my code secure?",
    answer: "Yes, all code is generated with security best practices including input validation, authentication patterns, and secure API design. Your projects are private and encrypted."
  },
  {
    question: "What's included in the free plan?",
    answer: "The free plan includes 5 projects per month, basic AI generation, community support, and 1GB storage. Upgrade to Pro for unlimited projects and advanced features."
  },
  {
    question: "Can I export my code?",
    answer: "Absolutely! You can download all your generated code files at any time. The code is yours to use, modify, and deploy anywhere you like."
  }
];

const ContactPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`${API}/contact`, formData);
      setIsSubmitted(true);
      toast.success("Message sent successfully!");
    } catch (error) {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#041C18]">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-[#06211E]/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className="text-[#94A3B8] hover:text-white"
              onClick={() => navigate(-1)}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
          <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
            <RockerLogo className="w-8 h-8" />
            <span className="text-xl font-bold text-white">ROCKER</span>
          </Link>
          <Button
            className="btn-primary"
            onClick={() => navigate("/login")}
            data-testid="get-started-btn"
          >
            Get Started
          </Button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Get in Touch
          </h1>
          <p className="text-lg text-[#94A3B8] max-w-2xl mx-auto">
            Have questions about ROCKER? We're here to help.
            Send us a message or check our FAQ below.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-[#06211E]/50 border-[#00FF9C]/20">
              <CardContent className="p-8">
                {isSubmitted ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#00FF9C]/20 flex items-center justify-center">
                      <Check className="w-8 h-8 text-[#00FF9C]" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Message Sent!
                    </h3>
                    <p className="text-[#94A3B8] mb-6">
                      We'll get back to you as soon as possible.
                    </p>
                    <Button
                      className="btn-secondary"
                      onClick={() => {
                        setIsSubmitted(false);
                        setFormData({ name: "", email: "", message: "" });
                      }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-lg bg-[#1A0F2E] flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-[#7C3AED]" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Contact Us</h2>
                        <p className="text-sm text-[#94A3B8]">We usually respond within 24 hours</p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                          Name
                        </label>
                        <Input
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Your name"
                          className="input-default"
                          data-testid="contact-name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                          Email
                        </label>
                        <Input
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="input-default"
                          data-testid="contact-email"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                          Message
                        </label>
                        <Textarea
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="How can we help you?"
                          className="input-default min-h-[150px] resize-none"
                          data-testid="contact-message"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full btn-primary"
                        disabled={isSubmitting}
                        data-testid="contact-submit"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 mr-2" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </form>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Contact Info */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#06211E]/50 border border-white/10">
                <Mail className="w-5 h-5 text-[#00FF9C] mb-2" />
                <p className="text-sm text-[#94A3B8]">Email</p>
                <p className="text-white font-medium">support@rocker.app</p>
              </div>
              <div className="p-4 rounded-lg bg-[#06211E]/50 border border-white/10">
                <MessageSquare className="w-5 h-5 text-[#7C3AED] mb-2" />
                <p className="text-sm text-[#94A3B8]">Community</p>
                <p className="text-white font-medium">Discord Server</p>
              </div>
            </div>
          </motion.div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#1A0F2E] flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-[#00FF9C]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Frequently Asked Questions</h2>
                <p className="text-sm text-[#94A3B8]">Quick answers to common questions</p>
              </div>
            </div>

            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-[#06211E]/50 border border-white/10 rounded-lg px-4 data-[state=open]:border-[#00FF9C]/30"
                >
                  <AccordionTrigger
                    className="text-white hover:text-[#00FF9C] hover:no-underline py-4"
                    data-testid={`faq-${index}`}
                  >
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[#94A3B8] pb-4">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 mt-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm text-[#94A3B8]">
            © 2026 ROCKER. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;
