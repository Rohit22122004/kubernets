'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Zap, LogOut, ArrowLeft, RefreshCw, Copy, ExternalLink, Loader } from 'lucide-react'
import { getPodLogs, getGrafanaUrl } from '@/lib/api'
import { ErrorAlert } from '@/components/error-alert'

export default function PodLogsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const podName = searchParams.get('podName')
  const namespace = searchParams.get('namespace')
  const logsEndRef = useRef<HTMLDivElement>(null)
  const logsContainerRef = useRef<HTMLDivElement>(null)

  const [logs, setLogs] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [podStatus, setPodStatus] = useState<string>('Unknown')
  const [autoScroll, setAutoScroll] = useState(true)
  const [copied, setCopied] = useState(false)
  const [grafanaLoading, setGrafanaLoading] = useState(false)

  useEffect(() => {
    const authToken = localStorage.getItem('authToken')
    if (!authToken || !podName || !namespace) {
      router.push('/dashboard')
      return
    }
    setToken(authToken)
  }, [router, podName, namespace])

  useEffect(() => {
    if (!token || !podName || !namespace) return

    const fetchLogs = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await getPodLogs(token, podName, namespace)

        if (result.success) {
          setLogs(result.logs)
          setPodStatus(result.status)
        } else {
          setError(result.logs)
        }
      } catch (err) {
        setError('Failed to fetch pod logs')
        console.error('[v0] Error fetching logs:', err)
      } finally {
        setLoading(false)
      }
    }

    // Initial fetch
    fetchLogs()

    // Auto-refresh every 2 seconds
    const interval = setInterval(fetchLogs, 2000)
    return () => clearInterval(interval)
  }, [token, podName, namespace])

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs, autoScroll])

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(logs)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleOpenGrafana = async () => {
    if (!token) return
    try {
      setGrafanaLoading(true)
      const result = await getGrafanaUrl(token)
      if (result.success && result.url) {
        window.open(result.url, '_blank')
      } else {
        setError('Failed to get Grafana URL')
      }
    } catch (err) {
      setError('Failed to open Grafana')
      console.error('[v0] Error getting Grafana URL:', err)
    } finally {
      setGrafanaLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
        return 'text-green-500'
      case 'pending':
        return 'text-yellow-500'
      case 'failed':
      case 'crashloop':
        return 'text-red-500'
      default:
        return 'text-gray-500'
    }
  }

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
          </div>
          <button
            onClick={() => {
              localStorage.clear()
              router.push('/')
            }}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition font-medium flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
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

        {/* Pod Header */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6 fade-in-up">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={() => router.back()}
                  className="p-2 hover:bg-border rounded-lg transition-colors"
                  title="Go back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-3xl font-bold text-foreground">{podName}</h1>
              </div>
              <div className="ml-11 space-y-1">
                <p className="text-sm text-muted-foreground">Namespace: <span className="font-semibold text-primary">{namespace}</span></p>
                <p className="text-sm text-muted-foreground">Status: <span className={`font-semibold ${getStatusColor(podStatus)}`}>{podStatus}</span></p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleOpenGrafana}
                disabled={grafanaLoading}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium flex items-center gap-2 disabled:opacity-50"
              >
                {grafanaLoading ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <ExternalLink className="w-4 h-4" />
                )}
                Open Grafana
              </button>
            </div>
          </div>
        </div>

        {/* Logs Panel */}
        <div className="bg-card border border-border rounded-lg overflow-hidden fade-in-up" style={{ animationDelay: '100ms' }}>
          {/* Logs Toolbar */}
          <div className="bg-background border-b border-border px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-card border border-border rounded">
                <input
                  type="checkbox"
                  id="autoScroll"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <label htmlFor="autoScroll" className="text-sm text-muted-foreground cursor-pointer select-none">
                  Auto-scroll
                </label>
              </div>
              <span className="text-xs text-muted-foreground">
                {logs.split('\n').length} lines
              </span>
            </div>
            <button
              onClick={handleCopyLogs}
              className="px-3 py-1 bg-card border border-border rounded hover:bg-border transition flex items-center gap-2 text-sm"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          {/* Logs Content */}
          <div
            ref={logsContainerRef}
            className="h-96 overflow-y-auto bg-background px-6 py-4 font-mono text-sm"
          >
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <Loader className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-muted-foreground">Loading logs...</p>
                </div>
              </div>
            ) : logs ? (
              <div className="space-y-1">
                {logs.split('\n').map((line, index) => (
                  <div
                    key={index}
                    className="text-muted-foreground hover:bg-card/50 px-2 py-1 rounded transition-colors"
                  >
                    <span className="text-primary/60 select-none">{String(index + 1).padStart(4, ' ')}</span>
                    <span className="mx-3">|</span>
                    <span className="text-foreground break-words">{line || ' '}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No logs available for this pod</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex gap-3 fade-in-up" style={{ animationDelay: '200ms' }}>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-card border border-border text-foreground rounded-lg hover:bg-border transition font-medium flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cluster
          </button>
          <Link
            href="/dashboard"
            className="px-6 py-2 bg-card border border-border text-foreground rounded-lg hover:bg-border transition font-medium"
          >
            Go to Dashboard
          </Link>
        </div>
      </main>
    </div>
  )
}
