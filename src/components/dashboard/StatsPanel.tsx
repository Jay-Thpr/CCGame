'use client'

import { cn } from '@/lib/utils'

interface StatsPanelProps {
  attempts: number
  timeElapsed: number
  tokenEfficiency: 1 | 2 | 3 | null
  isComplete: boolean
}

export function StatsPanel({
  attempts,
  timeElapsed,
  tokenEfficiency,
  isComplete: _isComplete,
}: StatsPanelProps) {
  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const getEfficiencyColor = (rating: 1 | 2 | 3 | null) => {
    if (rating === null) return 'var(--text-muted)'
    if (rating === 3) return 'var(--accent-green)'
    if (rating === 2) return 'var(--accent-amber)'
    return 'var(--accent-red)'
  }

  const getEfficiencyLabel = (rating: 1 | 2 | 3 | null) => {
    if (rating === null) return 'Not rated'
    if (rating === 3) return 'Excellent'
    if (rating === 2) return 'Good'
    return 'Needs work'
  }

  return (
    <div
      className={cn(
        'grid grid-cols-3 gap-3 p-3 rounded-lg border',
        'bg-opacity-50'
      )}
      style={{
        borderColor: 'var(--terminal-border)',
        background: 'rgba(17, 17, 17, 0.5)',
      }}
    >
      {/* Attempts */}
      <div className="space-y-1 text-center">
        <div
          className="text-sm font-bold font-sans"
          style={{ color: 'var(--text-primary)' }}
        >
          {attempts}
        </div>
        <div
          className="text-xs font-mono"
          style={{ color: 'var(--text-secondary)' }}
        >
          {attempts === 1 ? 'attempt' : 'attempts'}
        </div>
      </div>

      {/* Time */}
      <div className="space-y-1 text-center border-l border-r" style={{ borderColor: 'var(--terminal-border)' }}>
        <div
          className="text-sm font-bold font-mono"
          style={{ color: 'var(--text-primary)' }}
        >
          {formatTime(timeElapsed)}
        </div>
        <div
          className="text-xs font-mono"
          style={{ color: 'var(--text-secondary)' }}
        >
          elapsed
        </div>
      </div>

      {/* Token Efficiency */}
      <div className="space-y-1 text-center">
        <div className="flex justify-center gap-1">
          {[1, 2, 3].map((star) => (
            <div
              key={star}
              className="w-2 h-2 rounded-full"
              style={{
                background:
                  tokenEfficiency && star <= tokenEfficiency
                    ? getEfficiencyColor(tokenEfficiency)
                    : 'var(--text-muted)',
                opacity:
                  tokenEfficiency && star <= tokenEfficiency ? 1 : 0.2,
              }}
            />
          ))}
        </div>
        <div
          className="text-xs font-mono"
          style={{ color: getEfficiencyColor(tokenEfficiency) }}
        >
          {getEfficiencyLabel(tokenEfficiency)}
        </div>
      </div>
    </div>
  )
}
