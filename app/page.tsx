'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Zap, Shield, Gauge, Users, GitBranch, Rocket } from 'lucide-react'

export default function Home() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const router = useRouter()

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
      setEmail('')
      setTimeout(() => setSubmitted(false), 3000)
    }
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="w-full bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-md border-b border-border z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">KubeFlow</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('features')} className="text-muted-foreground hover:text-foreground transition">
              Features
            </button>
            <button onClick={() => scrollToSection('benefits')} className="text-muted-foreground hover:text-foreground transition">
              Benefits
            </button>
            <button onClick={() => router.push('/login')} className="text-muted-foreground hover:text-foreground transition">
              Get Started
            </button>
          </div>
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition font-medium text-sm"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 min-h-screen flex items-center">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative max-w-6xl mx-auto w-full">
          <div className="text-center fade-in-up">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-balance">
              Orchestrate Your Containers <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                At Scale
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
              Enterprise-grade container orchestration platform designed for modern cloud infrastructure. Deploy, scale, and manage your applications with ease.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <button
                onClick={() => router.push('/login')}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold text-lg"
              >
                Get Started Free
              </button>
              <button className="px-8 py-3 border border-primary text-primary rounded-lg hover:bg-primary/5 transition font-semibold text-lg">
                Watch Demo
              </button>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => scrollToSection('features')}
                className="animate-bounce"
              >
                <ChevronDown className="w-8 h-8 text-primary" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to manage containerized applications at scale
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: 'Lightning Fast',
                description: 'Deploy containers in seconds with automatic scaling and load balancing.'
              },
              {
                icon: Shield,
                title: 'Enterprise Security',
                description: 'Built-in security policies, RBAC, and compliance tools for production workloads.'
              },
              {
                icon: Gauge,
                title: 'Real-time Monitoring',
                description: 'Comprehensive metrics and monitoring to track your cluster performance.'
              },
              {
                icon: Users,
                title: 'Team Collaboration',
                description: 'Multi-team support with granular permissions and audit logs.'
              },
              {
                icon: GitBranch,
                title: 'CI/CD Integration',
                description: 'Seamless integration with your existing DevOps pipelines.'
              },
              {
                icon: Rocket,
                title: 'Auto Scaling',
                description: 'Intelligent autoscaling based on metrics and custom policies.'
              }
            ].map((feature, i) => (
              <div
                key={i}
                className="p-6 border border-border rounded-xl bg-background hover:border-primary/50 transition group fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <feature.icon className="w-8 h-8 text-primary mb-4 group-hover:scale-110 transition" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="fade-in-up">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Why Choose KubeFlow?</h2>
              <div className="space-y-4">
                {[
                  { label: 'Uptime', value: '99.99%' },
                  { label: 'Deployment Time', value: '< 30 seconds' },
                  { label: 'Active Users', value: '10,000+' },
                  { label: 'Cost Savings', value: '40% reduction' }
                ].map((stat, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="font-semibold text-lg text-primary">{stat.value}</p>
                      <p className="text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-2xl opacity-20 blur-xl"></div>
                <div className="relative bg-card border border-border rounded-2xl p-8">
                  <div className="text-center space-y-4">
                    <p className="text-sm font-mono text-muted-foreground">$ kubectl apply -f deployment.yaml</p>
                    <div className="h-32 bg-background rounded font-mono text-xs text-primary overflow-hidden">
                      <div className="p-4 space-y-1">
                        <p>{"deployment.apps/myapp created"}</p>
                        <p>{"service/myapp created"}</p>
                        <p>{"✓ Running 10/10 replicas"}</p>
                        <p className="text-accent">{"✓ Deployment successful"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 blur-3xl"></div>
        </div>

        <div className="max-w-2xl mx-auto relative">
          <div className="bg-card border border-border rounded-2xl p-8 md:p-12 backdrop-blur-sm">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">Join Thousands of Teams</h2>
            <p className="text-muted-foreground text-center mb-8">
              Start orchestrating your containers today. Get your first 30 days free.
            </p>

            <form onSubmit={handleSignUp} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
                required
              />
              <button
                type="submit"
                className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold whitespace-nowrap"
              >
                Sign Up Free
              </button>
            </form>

            {submitted && (
              <p className="text-center text-primary mt-4 animate-fade-in">
                ✓ Welcome! Check your email for next steps.
              </p>
            )}

            <p className="text-xs text-muted-foreground text-center mt-4">
              No credit card required. 30-day free trial. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Zap className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold">KubeFlow</span>
              </div>
              <p className="text-muted-foreground text-sm">Enterprise container orchestration platform.</p>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Documentation'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers'] },
              { title: 'Resources', links: ['Docs', 'API', 'Support'] }
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link, j) => (
                    <li key={j}>
                      <a href="#" className="text-muted-foreground hover:text-foreground transition text-sm">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center text-muted-foreground text-sm">
            <p>&copy; 2025 KubeFlow. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-foreground transition">Twitter</a>
              <a href="#" className="hover:text-foreground transition">GitHub</a>
              <a href="#" className="hover:text-foreground transition">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
