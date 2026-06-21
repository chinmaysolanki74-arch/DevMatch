/**
 * Landing Page
 * ==============
 * Public-facing hero page designed to impress recruiters.
 * Features gradient effects, modern layout, and clear CTAs.
 */

import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Brain, MessageSquare, Kanban, Users, Zap, Github, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Idea Generator',
    description: 'Get instant project ideas with architecture and tech stack recommendations powered by Google Gemini.',
  },
  {
    icon: Kanban,
    title: 'Smart Kanban Board',
    description: 'Drag-and-drop task management with AI-generated backlogs. Plan your sprint in seconds.',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Chat',
    description: 'Collaborate with your team instantly. Ask @Gemini for in-chat AI mentoring and debugging help.',
  },
  {
    icon: Users,
    title: 'AI Team Formation',
    description: 'Find the perfect teammates. Our AI matches skills and roles for balanced, high-performing teams.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl gradient-text">DevMatch</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/sign-in">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/sign-up">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Gradient background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-violet-500/5" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card mb-8 animate-fade-in">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">AI-Powered Collaboration Platform</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-fade-in">
            Build Winning Projects
            <br />
            <span className="gradient-text">with AI as Your Co-Pilot</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in">
            From ideation to deployment — DevMatch helps hackathon teams brainstorm ideas,
            form balanced teams, manage tasks, and collaborate in real-time with an AI mentor.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
            <Link to="/sign-up">
              <Button size="lg" className="text-base px-8 gap-2">
                Start Building Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="lg" className="text-base px-8 gap-2">
                <Github className="h-4 w-4" />
                View on GitHub
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything Your Team Needs
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A complete toolkit for hackathon success, powered by cutting-edge AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative rounded-xl border border-border bg-card p-6 lg:p-8 hover:shadow-lg hover:border-primary/20 transition-all duration-300"
              >
                <div className="rounded-lg bg-primary/10 w-12 h-12 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold mb-8">Built with Modern Technologies</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['React', 'Node.js', 'MongoDB', 'Socket.io', 'Google Gemini', 'AWS S3', 'Tailwind CSS', 'Clerk'].map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-full border border-border bg-card text-sm font-medium hover:border-primary/50 transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with ❤️ for hackathon teams everywhere. DevMatch © 2024</p>
        </div>
      </footer>
    </div>
  );
}
