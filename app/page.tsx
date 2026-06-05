"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Sparkles,
  FileText,
  Target,
  PenTool,
  BarChart3,
  GitBranch,
  TrendingUp,
  Upload,
  Search,
  Zap,
  Rocket,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Resume Analysis",
    description:
      "AI-powered resume parsing that extracts skills, projects, and strengths to build your career profile.",
  },
  {
    icon: Target,
    title: "AI Job Matching",
    description:
      "Intelligent job recommendations based on your skills, experience, and career goals with match scores.",
  },
  {
    icon: PenTool,
    title: "Personalized Cover Letters",
    description:
      "Generate tailored cover letters for each application that highlight your most relevant qualifications.",
  },
  {
    icon: BarChart3,
    title: "Application Tracking",
    description:
      "Track every application from submission to interview with a visual timeline and status updates.",
  },
  {
    icon: GitBranch,
    title: "Skill Gap Analysis",
    description:
      "Identify missing skills for your target roles and get a personalized learning roadmap.",
  },
  {
    icon: TrendingUp,
    title: "Career Recommendations",
    description:
      "AI-driven career path suggestions based on your current skill set and market demand.",
  },
];

const steps = [
  { icon: Upload, label: "Upload Resume", num: "01" },
  { icon: Search, label: "AI Analysis", num: "02" },
  { icon: Target, label: "Job Matching", num: "03" },
  { icon: Zap, label: "Application Generation", num: "04" },
  { icon: Rocket, label: "Track Progress", num: "05" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-lg">AutoPilot Apply</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="hover:text-foreground transition-colors">
                How It Works
              </a>
              <a href="#pricing" className="hover:text-foreground transition-colors">
                Pricing
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="gradient-bg text-white border-0 hover:opacity-90">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-chart-4/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto text-center relative">
          <div className="animate-fade-in opacity-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-muted-foreground mb-8">
              <Sparkles className="w-4 h-4 text-primary" />
              AI-Powered Career Intelligence
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-fade-in opacity-0 stagger-1">
            Your AI Career
            <br />
            <span className="gradient-text">Agent</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in opacity-0 stagger-2">
            Upload your resume and let AI analyze, discover opportunities,
            generate applications, track progress, and improve your career
            journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in opacity-0 stagger-3">
            <Link href="/signup">
              <Button
                size="lg"
                className="gradient-bg text-white border-0 hover:opacity-90 text-base px-8"
              >
                Get Started
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="text-base px-8 glass"
            >
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in opacity-0 stagger-4">
            <div>
              <div className="text-3xl font-bold gradient-text">10K+</div>
              <div className="text-sm text-muted-foreground mt-1">
                Resumes Analyzed
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold gradient-text">50K+</div>
              <div className="text-sm text-muted-foreground mt-1">
                Jobs Matched
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold gradient-text">95%</div>
              <div className="text-sm text-muted-foreground mt-1">
                Match Accuracy
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to
              <span className="gradient-text"> Land Your Dream Job</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A complete AI-powered career toolkit that automates the entire job
              search process.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="glass-card p-6 hover:border-primary/30 transition-all duration-300 group animate-fade-in opacity-0"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-lg gradient-bg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Five simple steps from resume to career success.
            </p>
          </div>
          <div className="grid md:grid-cols-5 gap-8">
            {steps.map((step, i) => (
              <div key={step.label} className="text-center relative group">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-primary/50 to-transparent" />
                )}
                <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform relative z-10 shadow-lg shadow-primary/20">
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-xs font-mono text-primary/60 mb-2">
                  STEP {step.num}
                </div>
                <div className="font-semibold text-sm">{step.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center glass-card p-12 relative overflow-hidden">
          <div className="absolute inset-0 gradient-bg opacity-5" />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Let AI Drive Your Career?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join thousands of job seekers who have accelerated their career search with AutoPilot Apply.
            </p>
            <Link href="/signup">
              <Button
                size="lg"
                className="gradient-bg text-white border-0 hover:opacity-90 text-base px-8"
              >
                Start for Free
                <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-lg">AutoPilot Apply</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered career assistant for the modern job seeker.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Product</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="hover:text-foreground cursor-pointer transition-colors">Features</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Pricing</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Changelog</div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Company</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="hover:text-foreground cursor-pointer transition-colors">About</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Blog</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Careers</div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-sm">Support</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="hover:text-foreground cursor-pointer transition-colors">Documentation</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Contact</div>
                <div className="hover:text-foreground cursor-pointer transition-colors">Privacy</div>
              </div>
            </div>
          </div>
          <div className="border-t border-border/50 mt-8 pt-8 text-center text-sm text-muted-foreground">
            &copy; 2025 AutoPilot Apply. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
