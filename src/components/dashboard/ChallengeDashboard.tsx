'use client'

import { useState } from 'react'
import { Flame, Clock, Lightbulb, ChevronDown, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Challenge, GameState } from '@/lib/types'
import { getXPProgress, getXPToNextLevel } from '@/lib/xp'

interface ChallengeDashboardProps {
  challenge: Challenge
  gameState: GameState
  attempts: number
  elapsed: number
  showHint: boolean
  hintText?: string
  onSubmit: () => void
  inputDisabled: boolean
}

const typeLabels: Record<string, string> = {
  'terminal-command': 'Terminal',
  'prompt-builder': 'Prompt Builder',
  decision: 'Decision',
  'spot-the-bug': 'Spot the Bug',
  sequence: 'Sequence',
  'token-optimizer': 'Token Optimizer',
}

export function ChallengeDashboard({
  challenge,
  gameState,
  attempts,
  elapsed,
  showHint,
  hintText,
  onSubmit,
  inputDisabled,
}: ChallengeDashboardProps) {
  const [hintExpanded, setHintExpanded] = useState(false)

  const { player } = gameState
  const xpProgress = getXPProgress(player.totalXP) * 100
  const xpToNext = getXPToNextLevel(player.totalXP)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const typeLabel = typeLabels[challenge.type] ?? challenge.type

  return (
    <div className="flex h-full flex-col rounded-md border border-border/50 bg-surface">
      {/* XP Progress */}
      <div className="border-b border-border/30 p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Level {player.level}
          </span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {player.totalXP.toLocaleString()} / {(player.totalXP + xpToNext).toLocaleString()}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary/50">
          <div
            className="h-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      {/* Challenge Info */}
      <div className="border-b border-border/30 p-4">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-accent">
          {typeLabel}
        </div>
        <h2 className="text-lg font-medium text-foreground">{challenge.title}</h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-px border-b border-border/30 bg-border/30">
        {/* Streak */}
        <div className="bg-surface p-4">
          <div className="mb-2 flex items-center gap-1.5 text-muted-foreground/60">
            <Flame className="h-3.5 w-3.5" />
            <span className="font-mono text-[10px] uppercase tracking-widest">Streak</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-medium tabular-nums text-foreground">
              {player.streakCount}
            </span>
            {player.currentStreakMultiplier > 1 && (
              <span className="font-mono text-xs text-accent">
                {player.currentStreakMultiplier}x
              </span>
            )}
          </div>
        </div>

        {/* Time */}
        <div className="bg-surface p-4">
          <div className="mb-2 flex items-center gap-1.5 text-muted-foreground/60">
            <Clock className="h-3.5 w-3.5" />
            <span className="font-mono text-[10px] uppercase tracking-widest">Time</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-medium tabular-nums text-foreground">
              {formatTime(elapsed)}
            </span>
          </div>
        </div>
      </div>

      {/* Attempts */}
      <div className="border-b border-border/30 p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
            Attempts
          </span>
          <span className="font-mono text-sm tabular-nums text-foreground">{attempts}</span>
        </div>
      </div>

      {/* Hint Section */}
      <div className="flex-1 p-4">
        <button
          onClick={() => showHint && setHintExpanded(!hintExpanded)}
          disabled={!showHint}
          className={cn(
            'flex w-full items-center justify-between rounded border px-3 py-2.5 transition-all',
            showHint
              ? 'border-border/50 bg-surface-elevated hover:border-border hover:bg-surface-hover'
              : 'cursor-not-allowed border-border/20 bg-surface-elevated/30 opacity-60'
          )}
        >
          <div className="flex items-center gap-2">
            <Lightbulb
              className={cn('h-3.5 w-3.5', showHint ? 'text-warning' : 'text-muted-foreground/40')}
            />
            <span className="font-mono text-xs text-foreground/80">
              {showHint ? 'View hint' : 'Hint unlocks after 2 attempts'}
            </span>
          </div>
          {showHint && (
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-muted-foreground transition-transform',
                hintExpanded && 'rotate-180'
              )}
            />
          )}
        </button>

        {hintExpanded && showHint && hintText && (
          <div className="mt-3 rounded border border-warning/20 bg-glow-accent p-3">
            <p className="font-mono text-xs leading-relaxed text-foreground/80">{hintText}</p>
          </div>
        )}
      </div>

      {/* Submit Button */}
      {!inputDisabled && (
        <div className="border-t border-border/30 p-4">
          <button
            onClick={onSubmit}
            className="group flex w-full items-center justify-center gap-2 rounded bg-primary py-2.5 font-mono text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Submit</span>
            <kbd className="ml-1 rounded bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[10px]">
              {'⌘↵'}
            </kbd>
          </button>
        </div>
      )}
    </div>
  )
}
