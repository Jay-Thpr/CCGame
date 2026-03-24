'use client'

import { Lock, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { WorldInfo, WorldProgress } from '@/lib/types'

interface WorldCardProps {
  world: WorldInfo
  progress: WorldProgress | undefined
  playerLevel: number
  onClick: () => void
}

export function WorldCard({ world, progress, onClick }: WorldCardProps) {
  const status = progress?.status ?? 'locked'
  const isLocked = status === 'locked'
  const isComplete = status === 'complete'
  const isInProgress = status === 'active'

  // Count completed challenges
  const completedCount = Object.values(progress?.challenges ?? {}).filter(
    (c) => c.status === 'complete'
  ).length
  const totalCount = Object.keys(progress?.challenges ?? {}).length || 5

  // World index derived from id (world-1 → 1)
  const worldNum = parseInt(world.id.replace('world-', ''), 10)

  const cardClassName = cn(
    'group relative flex flex-col overflow-hidden rounded-md border transition-all duration-200',
    isLocked
      ? 'cursor-not-allowed border-border/30 bg-surface/50'
      : 'cursor-pointer border-border/50 bg-surface hover:border-border hover:bg-surface-elevated',
    isComplete && 'border-l-2 border-l-primary',
    isInProgress && 'border-l-2 border-l-accent'
  )

  const cardContent = (
    <div className="flex flex-1 flex-col p-5">
      {/* Header row */}
      <div className="mb-4 flex items-center justify-between">
        <span
          className={cn(
            'font-mono text-[10px] uppercase tracking-widest',
            isLocked ? 'text-muted-foreground/50' : 'text-muted-foreground'
          )}
        >
          World {worldNum.toString().padStart(2, '0')}
        </span>

        {isLocked ? (
          <Lock className="h-3.5 w-3.5 text-muted-foreground/40" />
        ) : isComplete ? (
          <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
            Complete
          </span>
        ) : isInProgress ? (
          <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
            In Progress
          </span>
        ) : null}
      </div>

      {/* Title and description */}
      <h3
        className={cn(
          'mb-1 text-base font-medium',
          isLocked ? 'text-foreground/40' : 'text-foreground'
        )}
      >
        {world.name}
      </h3>
      <p
        className={cn(
          'text-sm leading-relaxed',
          isLocked ? 'text-muted-foreground/40' : 'text-muted-foreground'
        )}
      >
        {world.tagline}
      </p>

      {/* Progress indicator */}
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Progress dots */}
            <div className="flex gap-1">
              {Array.from({ length: totalCount }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-1 w-3 rounded-full transition-colors',
                    i < completedCount
                      ? isComplete
                        ? 'bg-primary'
                        : 'bg-accent'
                      : isLocked
                        ? 'bg-border/30'
                        : 'bg-border'
                  )}
                />
              ))}
            </div>
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                isLocked ? 'text-muted-foreground/40' : 'text-muted-foreground'
              )}
            >
              {completedCount}/{totalCount}
            </span>
          </div>

          {!isLocked && (
            <ChevronRight
              className={cn(
                'h-4 w-4 text-muted-foreground transition-transform duration-200',
                'group-hover:translate-x-0.5 group-hover:text-foreground'
              )}
            />
          )}
        </div>
      </div>
    </div>
  )

  if (isLocked) {
    return <div className={cardClassName}>{cardContent}</div>
  }

  return (
    <Link href={`/world/${world.id}`} onClick={onClick} className={cardClassName}>
      {cardContent}
    </Link>
  )
}
