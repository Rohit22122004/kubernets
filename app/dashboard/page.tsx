'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Zap, LogOut, RefreshCw, AlertCircle } from 'lucide-react'
import { getNodes, Node, Pod } from '@/lib/api'
import { NodePodVisualization } from '@/components/node-pod-visualization'
import { ErrorAlert } from '@/components/error-alert'

export default function ClusterVisualizationPage() {
  const router = useRouter()
  const [nodes, setNodes] = useState<Node[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [provider, setProvider] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  useEffect(() => {
    const authToken = localStorage.getItem('authToken')
    const userData = localStorage.getItem('user')
    const selectedProvider = localStorage.getItem('selectedProvider')

    if (!authToken) {
      router.push('/login')
      return
    }

    setToken(authToken)
    setProvider(selectedProvider)
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [router])

  useEffect(() => {
    if (!token) return

    const fetchClusterData = async () => {
      try {
        setLoading(true)
        const result = await getNodes(token)

        if (!result.success) {
          if (result.nodes.length === 0) {
            setError('No cluster data available. Please ensure your cluster is running.')
          }
        }

        setNodes(result.nodes)
        setLastRefresh(new Date())
      } catch (err) {
        setError('Failed to fetch cluster data')
        console.error('[v0] Error fetching nodes:', err)
      } finally {
        setLoading(false)
      }
    }

    // Initial fetch
    fetchClusterData()

    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchClusterData, 5000)
    return () => clearInterval(interval)
  }, [token])

  const handlePodClick = (pod: Pod, nodeId: string) => {
    router.push(`/pod-logs?podName=${pod.name}&namespace=${pod.namespace}`)
  }

  const handleRefresh = async () => {
    if (!token) return
    try {
      setLoading(true)
      const result = await getNodes(token)
      setNodes(result.nodes)
      setLastRefresh(new Date())
    } catch (err) {
      setError('Failed to refresh cluster data')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    router.push('/')
  }

  const totalPods = nodes.reduce((sum, node) => sum + (node.pods?.length || 0), 0)
  const runningPods = nodes.reduce((sum, node) => sum + (node.pods?.filter(p => p.status === 'Running').length || 0), 0)
  const failedPods = nodes.reduce((sum, node) => sum + (node.pods?.filter(p => p.status === 'Failed' || p.status === 'CrashLoop').length || 0), 0)

  return (
    <div className="w-full min-h-screen bg-background text-foreground">
      {/* Header */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">KubeFlow</span>
            </Link>
            <div className="hidden md:flex items-center gap-2 text-sm">
              <div className="px-3 py-1 bg-card border border-border rounded-full">
                <span className="text-muted-foreground">Provider:</span>
                <span className="font-semibold text-primary ml-2">{provider?.toUpperCase() || 'N/A'}</span>
              </div>
              <div className="px-3 py-1 bg-card border border-border rounded-full">
                <span className="text-muted-foreground">User:</span>
                <span className="font-semibold text-primary ml-2">{user?.username || 'N/A'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              className="p-2 hover:bg-card rounded-lg transition-colors text-muted-foreground hover:text-foreground"
              title="Refresh cluster data"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition font-medium flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6">
            <ErrorAlert message={error} onClose={() => setError(null)} type="error" />
          </div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-4 fade-in-up">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Nodes</p>
            <p className="text-3xl font-bold text-primary">{nodes.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Connected</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 fade-in-up" style={{ animationDelay: '50ms' }}>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Total Pods</p>
            <p className="text-3xl font-bold text-primary">{totalPods}</p>
            <p className="text-xs text-muted-foreground mt-1">All pods</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 fade-in-up" style={{ animationDelay: '100ms' }}>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Running</p>
            <p className="text-3xl font-bold text-green-500">{runningPods}</p>
            <p className="text-xs text-muted-foreground mt-1">Healthy</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 fade-in-up" style={{ animationDelay: '150ms' }}>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Failed</p>
            <p className={`text-3xl font-bold ${failedPods > 0 ? 'text-red-500' : 'text-gray-500'}`}>
              {failedPods}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Errors</p>
          </div>
        </div>

        {/* Last Refresh Info */}
        <div className="mb-6 text-xs text-muted-foreground">
          Last refreshed: {lastRefresh.toLocaleTimeString()} (Auto-refresh every 5s)
        </div>

        {/* Cluster Visualization */}
        <div className="fade-in-up" style={{ animationDelay: '200ms' }}>
          <h2 className="text-2xl font-bold text-foreground mb-4">Cluster Nodes & Pods</h2>
          <NodePodVisualization 
            nodes={nodes} 
            loading={loading}
            onPodClick={handlePodClick}
          />
        </div>
      </main>
    </div>
  )
}
