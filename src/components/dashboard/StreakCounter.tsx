'use client'

import { Flame, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StreakCounterProps {
  streakCount: number
  multiplier: number
}

export function StreakCounter({
  streakCount,
  multiplier,
}: StreakCounterProps) {
  const isActive = multiplier > 1

  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg border',
        'transition-all'
      )}
      style={{
        borderColor: isActive ? 'var(--accent-amber)' : 'var(--terminal-border)',
        background: isActive ? 'rgba(245, 158, 11, 0.05)' : 'transparent',
      }}
    >
      {/* Streak icon and count */}
      <div className="flex items-center gap-2">
        {streakCount > 0 ? (
          <Flame
            size={20}
            className={cn('transition-colors')}
            style={{ color: 'var(--accent-amber)' }}
          />
        ) : (
          <Zap
            size={20}
            style={{ color: 'var(--text-muted)' }}
          />
        )}
        <div>
          <div
            className="text-sm font-bold font-sans"
            style={{ color: 'var(--text-primary)' }}
          >
            {streakCount}
          </div>
          <div
            className="text-xs font-mono"
            style={{ color: 'var(--text-secondary)' }}
          >
            day streak
          </div>
        </div>
      </div>

      {/* Multiplier badge */}
      {multiplier > 1 && (
        <div
          className={cn(
            'ml-auto px-2 py-1 rounded text-xs font-bold',
            'border transition-all'
          )}
          style={{
            background: 'var(--accent-amber)',
            color: 'var(--background)',
            borderColor: 'var(--accent-amber)',
            boxShadow: '0 0 12px rgba(245, 158, 11, 0.4)',
          }}
        >
          {multiplier}x
        </div>
      )}
    </div>
  )
}
