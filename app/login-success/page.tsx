'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Zap, Cloud, Container, Anchor } from 'lucide-react'
import { selectCluster } from '@/lib/api'
import { ErrorAlert } from '@/components/error-alert'

interface Provider {
  id: string
  name: string
  title: string
  description: string
  icon: React.ReactNode
  color: string
  borderColor: string
  hoverBg: string
}

export default function ProviderSelectionPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    
    if (userData && userData !== 'undefined') {
      try {
        setUser(JSON.parse(userData))
      } catch (e) {
        console.log("[v0] Error parsing user data:", e)
        localStorage.removeItem('user')
      }
    }
  }, [])

  const providers: Provider[] = [
    {
      id: 'kind',
      name: 'KIND',
      title: 'Kubernetes in Docker',
      description: 'Run Kubernetes locally using Docker containers. Perfect for local development and testing.',
      icon: <Container className="w-8 h-8" />,
      color: 'from-blue-500 to-blue-600',
      borderColor: 'border-blue-500/30 hover:border-blue-500/60',
      hoverBg: 'hover:bg-blue-500/5'
    },
    {
      id: 'eks',
      name: 'AWS EKS',
      title: 'Amazon Elastic Kubernetes Service',
      description: 'Deploy and manage Kubernetes clusters on AWS with automatic scaling and high availability.',
      icon: <Cloud className="w-8 h-8" />,
      color: 'from-orange-500 to-orange-600',
      borderColor: 'border-orange-500/30 hover:border-orange-500/60',
      hoverBg: 'hover:bg-orange-500/5'
    },
    {
      id: 'minikube',
      name: 'Minikube',
      title: 'Minimal Kubernetes',
      description: 'Lightweight Kubernetes distribution designed for local development on laptops and desktops.',
      icon: <Anchor className="w-8 h-8" />,
      color: 'from-purple-500 to-purple-600',
      borderColor: 'border-purple-500/30 hover:border-purple-500/60',
      hoverBg: 'hover:bg-purple-500/5'
    }
  ]

  const handleProviderSelect = async (providerId: string) => {
    setSelectedProvider(providerId)
    setIsLoading(true)
    setError(null)

    const token = localStorage.getItem('authToken')

    if (!token || token === '' || token === 'undefined') {
      setError('Authentication token not found. Please login again.')
      setSelectedProvider(null)
      setIsLoading(false)
      console.log("[v0] Token validation failed. Token:", token)
      return
    }

    const providerName = providerId === 'eks' ? 'AWS_EKS' : providerId.toUpperCase()
    
    console.log("[v0] Selecting cluster with provider:", providerName, "Token:", token?.substring(0, 20) + "...")
    
    const result = await selectCluster(token, providerName)

    if (result.success) {
      localStorage.setItem('selectedProvider', providerId)
      // Show success animation then redirect
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      console.log("[v0] Cluster selection failed:", result.message)
      setError(result.message)
      setSelectedProvider(null)
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-background flex items-center justify-center px-4 py-8">
      {/* Background gradient animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative w-full max-w-4xl">
        {/* Error Alert */}
        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onClose={() => setError(null)} type="error" />
          </div>
        )}

        {/* Header Section */}
        <div className="text-center mb-12 fade-in-up">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Select Your Provider
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose your Kubernetes deployment environment to get started. Welcome, <span className="font-semibold text-primary">{user?.username || 'User'}</span>
          </p>
        </div>

        {/* Provider Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 fade-in-up" style={{ animationDelay: '100ms' }}>
          {providers.map((provider) => (
            <div
              key={provider.id}
              onClick={() => handleProviderSelect(provider.id)}
              className={`relative group cursor-pointer transition-all duration-300 ${
                selectedProvider === provider.id ? 'scale-105' : ''
              }`}
            >
              <div
                className={`h-full p-6 rounded-xl border-2 transition-all duration-300 ${provider.borderColor} ${provider.hoverBg} bg-card`}
              >
                {/* Icon Container */}
                <div className={`mb-4 inline-block p-3 rounded-lg bg-gradient-to-br ${provider.color} text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12`}>
                  {provider.icon}
                </div>

                {/* Provider Name */}
                <h3 className="text-xl font-bold text-foreground mb-1">
                  {provider.name}
                </h3>
                <p className="text-sm text-primary font-semibold mb-3">
                  {provider.title}
                </p>

                {/* Description */}
                <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
                  {provider.description}
                </p>

                {/* Select Button */}
                <button
                  disabled={isLoading && selectedProvider !== provider.id}
                  className={`w-full py-2 px-4 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 ${
                    selectedProvider === provider.id
                      ? `bg-gradient-to-r ${provider.color} text-white`
                      : 'bg-muted text-foreground hover:bg-border'
                  }`}
                >
                  {isLoading && selectedProvider === provider.id ? 'Connecting...' : 'Select'}
                </button>

                {/* Animated Border */}
                <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 border-2 border-gradient-to-r ${provider.color} pointer-events-none`}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Info Section */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8 fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Connected As</p>
              <p className="text-lg font-semibold text-foreground">{user?.username}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">User Role</p>
              <p className="text-lg font-semibold text-primary">{user?.role || 'USER'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Status</p>
              <p className="text-lg font-semibold text-green-500">Authenticated</p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row gap-4 justify-center items-center fade-in-up" style={{ animationDelay: '300ms' }}>
          <Link
            href="/"
            className="px-6 py-2 rounded-lg border border-border text-foreground hover:bg-card transition-colors"
          >
            Back to Home
          </Link>
          <button
            onClick={() => {
              localStorage.clear()
              router.push('/')
            }}
            className="px-6 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-all"
          >
            Logout
          </button>
        </div>

        {/* Logo Footer */}
        <div className="mt-12 text-center fade-in-up" style={{ animationDelay: '400ms' }}>
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">KubeFlow</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
