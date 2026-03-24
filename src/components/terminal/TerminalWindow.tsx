'use client'

import { cn } from '@/lib/utils'

interface TerminalWindowProps {
  context: string
  children: React.ReactNode
}

export function TerminalWindow({ context, children }: TerminalWindowProps) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-lg border overflow-hidden h-full',
        'shadow-lg'
      )}
      style={{
        borderColor: 'var(--terminal-border)',
        background: 'var(--terminal-bg)',
      }}
    >
      {/* Title bar */}
      <div
        className={cn(
          'flex items-center gap-2 px-4 py-3 border-b',
          'flex-shrink-0'
        )}
        style={{
          borderColor: 'var(--terminal-border)',
          background: 'var(--surface)',
        }}
      >
        {/* Traffic light buttons */}
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-colors cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition-colors cursor-pointer" />
        </div>

        {/* Path/context */}
        <span
          className="text-xs font-mono ml-2 flex-1 truncate"
          style={{ color: 'var(--text-secondary)' }}
        >
          {context}
        </span>

        {/* User label */}
        <span
          className="text-xs font-mono flex-shrink-0"
          style={{ color: 'var(--text-muted)' }}
        >
          claude
        </span>
      </div>

      {/* Terminal body */}
      <div className="flex-1 p-4 overflow-auto font-mono text-sm">
        {children}
      </div>
    </div>
  )
}
