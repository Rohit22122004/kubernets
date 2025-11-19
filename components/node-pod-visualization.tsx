'use client'

import React, { useState, useEffect } from 'react'
import { Node, Pod } from '@/lib/api'
import { Loader } from 'lucide-react'

interface NodePodVisualizationProps {
  nodes: Node[];
  loading: boolean;
  onPodClick: (pod: Pod, nodeId: string) => void;
}

export function NodePodVisualization({ nodes, loading, onPodClick }: NodePodVisualizationProps) {
  const [animatingPods, setAnimatingPods] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newPodNames = new Set<string>();
    nodes.forEach(node => {
      node.pods?.forEach(pod => {
        newPodNames.add(pod.name);
      });
    });

    const currentAnimatingPods = new Set(animatingPods);
    const addedPods = new Set([...newPodNames].filter(name => !currentAnimatingPods.has(name)));

    if (addedPods.size > 0) {
      setAnimatingPods(prev => new Set([...prev, ...addedPods]));
      setTimeout(() => {
        setAnimatingPods(prev => {
          const updated = new Set(prev);
          addedPods.forEach(name => updated.delete(name));
          return updated;
        });
      }, 600);
    }
  }, [nodes]);

  const getPodColor = (status: string) => {
    switch (status) {
      case 'Running':
        return 'bg-green-500';
      case 'Pending':
        return 'bg-yellow-500';
      case 'Failed':
      case 'CrashLoop':
      case 'Unknown':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPodBorder = (status: string) => {
    switch (status) {
      case 'Running':
        return 'border-green-400/50';
      case 'Pending':
        return 'border-yellow-400/50';
      case 'Failed':
      case 'CrashLoop':
      case 'Unknown':
        return 'border-red-400/50';
      default:
        return 'border-gray-400/50';
    }
  };

  const isErrorPod = (status: string) => status === 'Failed' || status === 'CrashLoop' || status === 'Unknown';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-8 h-8 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading cluster data...</p>
        </div>
      </div>
    );
  }

  if (!nodes || nodes.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <p className="text-muted-foreground text-lg mb-2">No nodes available</p>
          <p className="text-sm text-muted-foreground">Make sure your cluster is running and connected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {nodes.map((node) => (
        <div
          key={node.name}
          className="bg-card border border-border rounded-lg p-6 animate-in fade-in"
        >
          {/* Node Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground mb-1">{node.name}</h3>
              <div className="flex gap-4">
                <p className="text-sm text-muted-foreground">
                  Status: <span className="text-primary font-semibold">{node.status}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Pods: <span className="text-primary font-semibold">{node.pods?.length || 0}</span>
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">CPU Capacity</p>
              <p className="font-semibold text-foreground">{node.cpu || 'N/A'}</p>
              <p className="text-xs text-muted-foreground mt-2">Memory</p>
              <p className="font-semibold text-foreground">{node.memory || 'N/A'}</p>
            </div>
          </div>

          {/* Pods Container */}
          <div className="bg-background border border-border/50 rounded-lg p-4">
            {node.pods && node.pods.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {node.pods.map((pod) => (
                  <button
                    key={`${node.name}-${pod.name}`}
                    onClick={() => onPodClick(pod, node.name)}
                    className={`
                      relative w-12 h-12 rounded-full border-2 transition-all duration-300
                      ${getPodColor(pod.status)} ${getPodBorder(pod.status)}
                      hover:scale-110 hover:shadow-lg cursor-pointer
                      ${animatingPods.has(pod.name) ? 'animate-fade-in' : ''}
                      ${isErrorPod(pod.status) ? 'animate-pulse' : ''}
                      group
                    `}
                    title={`${pod.name} (${pod.status})`}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-card border border-border rounded px-2 py-1 text-xs whitespace-nowrap z-10">
                      <p className="font-semibold text-foreground">{pod.name}</p>
                      <p className="text-muted-foreground">{pod.status}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No pods running on this node</p>
            )}
          </div>

          {/* Node Stats */}
          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div className="bg-background border border-border/50 rounded p-2">
              <p className="text-muted-foreground">Restarts</p>
              <p className="font-semibold text-foreground">{node.pods?.reduce((sum, p) => sum + (p.restartCount || 0), 0) || 0}</p>
            </div>
            <div className="bg-background border border-border/50 rounded p-2">
              <p className="text-muted-foreground">Created</p>
              <p className="font-semibold text-foreground">{node.pods?.length ? new Date(node.pods[0].createdAt).toLocaleDateString() : 'N/A'}</p>
            </div>
            <div className="bg-background border border-border/50 rounded p-2">
              <p className="text-muted-foreground">Running</p>
              <p className="font-semibold text-foreground">{node.pods?.filter(p => p.status === 'Running').length || 0}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
