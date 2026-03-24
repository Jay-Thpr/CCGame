'use client'

import Link from 'next/link'
import { CheckCircle2, Circle, CircleDot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type Challenge, type WorldProgress } from '@/lib/types'

interface ChallengeListProps {
  challenges: Challenge[]
  worldProgress: WorldProgress
  worldId: string
}

const typeLabels: Record<string, string> = {
  'terminal-command': 'Terminal',
  'prompt-builder': 'Builder',
  'decision': 'Decision',
  'spot-the-bug': 'Debug',
  'sequence': 'Sequence',
  'token-optimizer': 'Optimizer',
}

export function ChallengeList({
  challenges,
  worldProgress,
  worldId: _worldId,
}: ChallengeListProps) {
  return (
    <div className="space-y-3">
      {challenges.map((challenge, index) => {
        const result = worldProgress.challenges[challenge.id]
        const status = result?.status ?? 'unseen'
        const isCompleted = status === 'complete'
        const isAttempted = status === 'attempted'

        return (
          <Link key={challenge.id} href={`/challenge/${challenge.id}`}>
            <div
              className={cn(
                'rounded-lg border p-4 transition-all duration-200',
                'hover:border-opacity-100 cursor-pointer',
                isCompleted && 'opacity-75',
                isAttempted && 'border-opacity-75'
              )}
              style={{
                borderColor:
                  isCompleted || isAttempted
                    ? 'var(--terminal-border)'
                    : 'var(--terminal-border)',
                background: isCompleted
                  ? 'rgba(74, 222, 128, 0.05)'
                  : isAttempted
                    ? 'rgba(245, 158, 11, 0.05)'
                    : 'transparent',
              }}
            >
              <div className="flex items-center gap-4">
                {/* Status icon */}
                <div className="flex-shrink-0">
                  {isCompleted && (
                    <CheckCircle2
                      size={20}
                      style={{ color: 'var(--accent-green)' }}
                    />
                  )}
                  {isAttempted && (
                    <CircleDot
                      size={20}
                      style={{ color: 'var(--amber)' }}
                    />
                  )}
                  {status === 'unseen' && (
                    <Circle
                      size={20}
                      style={{ color: 'var(--text-muted)' }}
                    />
                  )}
                </div>

                {/* Challenge info */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-3">
                    <div
                      className="text-sm font-semibold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {index + 1}
                    </div>
                    <h3
                      className="text-base font-semibold"
                      style={{
                        color: isCompleted
                          ? 'var(--text-secondary)'
                          : 'var(--text-primary)',
                      }}
                    >
                      {challenge.title}
                    </h3>
                  </div>

                  {/* Type badge */}
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'px-2 py-1 rounded text-xs font-semibold',
                        'uppercase tracking-wider'
                      )}
                      style={{
                        background: 'rgba(74, 222, 128, 0.15)',
                        color: 'var(--accent-green)',
                      }}
                    >
                      {typeLabels[challenge.type] || challenge.type}
                    </span>

                    {/* Attempts */}
                    {result && result.attempts > 0 && (
                      <span
                        className="text-xs font-mono"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {result.attempts} {result.attempts === 1 ? 'attempt' : 'attempts'}
                      </span>
                    )}
                  </div>
                </div>

                {/* XP earned */}
                {isCompleted && result?.bestScore && (
                  <div className="text-right">
                    <div
                      className="text-sm font-bold"
                      style={{ color: 'var(--accent-green)' }}
                    >
                      +{result.bestScore.xp}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      XP
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
