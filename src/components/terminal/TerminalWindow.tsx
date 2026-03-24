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
        'scanlines relative flex h-full flex-col overflow-hidden rounded-md border border-border/50',
        'shadow-lg'
      )}
      style={{ background: 'var(--terminal-bg)' }}
    >
      {/* macOS-style header */}
      <div
        className="flex items-center gap-2 border-b border-border/30 px-4 py-2.5 flex-shrink-0"
        style={{ background: 'var(--terminal-header)' }}
      >
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex-1 text-center">
          <span className="font-mono text-[11px] text-muted-foreground/70">{context}</span>
        </div>
        <span className="w-14 font-mono text-[11px] text-right text-muted-foreground/40">
          claude
        </span>
      </div>

      {/* Terminal body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-sm">{children}</div>
    </div>
  )
}
