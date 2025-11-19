'use client'

import React from 'react'
import { AlertCircle, X } from 'lucide-react'

interface ErrorAlertProps {
  message: string;
  onClose: () => void;
  type?: 'error' | 'warning' | 'info';
}

export function ErrorAlert({ message, onClose, type = 'error' }: ErrorAlertProps) {
  const bgColor = type === 'error' ? 'bg-red-500/10' : type === 'warning' ? 'bg-yellow-500/10' : 'bg-blue-500/10';
  const borderColor = type === 'error' ? 'border-red-500/30' : type === 'warning' ? 'border-yellow-500/30' : 'border-blue-500/30';
  const textColor = type === 'error' ? 'text-red-400' : type === 'warning' ? 'text-yellow-400' : 'text-blue-400';

  return (
    <div className={`${bgColor} ${borderColor} border rounded-lg p-4 flex items-start gap-3 animate-in slide-in-from-top`}>
      <AlertCircle className={`${textColor} w-5 h-5 flex-shrink-0 mt-0.5`} />
      <div className="flex-1">
        <p className={`${textColor} text-sm font-medium`}>{message}</p>
      </div>
      <button
        onClick={onClose}
        className={`${textColor} hover:opacity-70 transition-opacity`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
