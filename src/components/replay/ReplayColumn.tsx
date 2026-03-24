'use client'

import { cn } from '@/lib/utils'

interface ReplayColumnProps {
  type: 'bad' | 'good'
  prompt: string
  simulatedResponse: string
  tokensUsed: number
  roundsNeeded: number
}

export function ReplayColumn({
  type,
  prompt,
  simulatedResponse,
  tokensUsed,
  roundsNeeded,
}: ReplayColumnProps) {
  const isBad = type === 'bad'
  const accentColor = isBad ? 'var(--amber)' : 'var(--accent-green)'
  const borderColor = isBad ? '#f59e0b' : '#4ade80'
  const headerText = isBad ? 'Without this skill' : 'With this skill'

  return (
    <div
      className={cn('flex flex-col rounded-lg border p-4 space-y-4')}
      style={{
        borderColor: borderColor,
        background: 'var(--bg)',
      }}
    >
      {/* Header label */}
      <div
        className="text-sm font-semibold tracking-wide"
        style={{ color: accentColor }}
      >
        {headerText}
      </div>

      {/* Prompt section */}
      <div className="space-y-2">
        <div
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Prompt
        </div>
        <div
          className={cn(
            'rounded p-3 font-mono text-xs leading-relaxed',
            'border overflow-x-auto'
          )}
          style={{
            background: 'var(--bg)',
            borderColor: 'var(--terminal-border)',
            color: 'var(--accent-green)',
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>$ </span>
          {prompt}
        </div>
      </div>

      {/* Response section */}
      <div className="space-y-2">
        <div
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Response
        </div>
        <div
          className={cn(
            'rounded p-3 font-mono text-xs leading-relaxed',
            'border overflow-x-auto max-h-40'
          )}
          style={{
            background: 'var(--bg)',
            borderColor: 'var(--terminal-border)',
            color: 'var(--text-secondary)',
          }}
        >
          {simulatedResponse}
        </div>
      </div>

      {/* Footer with metrics */}
      <div
        className={cn(
          'flex items-center justify-between gap-4 pt-2 border-t',
          'text-xs font-mono'
        )}
        style={{
          borderColor: 'var(--terminal-border)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            style={{ color: accentColor }}
            className="font-semibold"
          >
            {tokensUsed}
          </span>
          <span>tokens</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            style={{ color: accentColor }}
            className="font-semibold"
          >
            {roundsNeeded}
          </span>
          <span>rounds</span>
        </div>
      </div>
    </div>
  )
}
