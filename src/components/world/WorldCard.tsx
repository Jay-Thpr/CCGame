'use client'

import Link from 'next/link'
import { Lock, CheckCircle, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type WorldInfo, type WorldProgress } from '@/lib/types'

interface WorldCardProps {
  world: WorldInfo
  progress: WorldProgress | undefined
  index: number
}

export function WorldCard({ world, progress, index }: WorldCardProps) {
  const status = progress?.status ?? 'locked'
  const isLocked = status === 'locked'
  const isComplete = status === 'complete'
  const isActive = status === 'active'

  // Count completed challenges
  const completedCount = Object.values(progress?.challenges ?? {}).filter(
    (c) => c.status === 'complete'
  ).length
  const totalCount = Object.keys(progress?.challenges ?? {}).length

  const isComingSoon = world.phase !== 'v1'

  return (
    <Link href={isLocked ? '#' : `/world/${world.id}`}>
      <div
        className={cn(
          'rounded-lg border-2 p-6 transition-all duration-200',
          'hover:shadow-lg',
          isActive &&
            'hover:border-opacity-100 cursor-pointer transform hover:scale-102',
          isComplete && 'cursor-pointer opacity-85 hover:opacity-100',
          isLocked && 'cursor-not-allowed opacity-60',
          isActive ? 'border-opacity-100' : 'border-opacity-50'
        )}
        style={{
          borderColor: isActive
            ? 'var(--accent-green)'
            : isComplete
              ? '#4ade80'
              : 'var(--terminal-border)',
          background: isActive
            ? 'rgba(74, 222, 128, 0.08)'
            : isComplete
              ? 'rgba(74, 222, 128, 0.04)'
              : 'var(--surface)',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Left content */}
          <div className="flex-1 space-y-3">
            {/* World number and status icon */}
            <div className="flex items-center gap-3">
              <div
                className="text-sm font-semibold uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                World {index + 1}
              </div>

              {isComplete && (
                <CheckCircle
                  size={16}
                  style={{ color: 'var(--accent-green)' }}
                />
              )}
              {isLocked && <Lock size={16} style={{ color: 'var(--text-muted)' }} />}

              {isComingSoon && (
                <div
                  className="px-2 py-1 rounded text-xs font-semibold"
                  style={{
                    background: 'rgba(245, 158, 11, 0.2)',
                    color: 'var(--amber)',
                  }}
                >
                  Coming Soon
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <h3
                className="text-2xl font-bold font-sans"
                style={{
                  color: isActive ? 'var(--accent-green)' : 'var(--text-primary)',
                }}
              >
                {world.name}
              </h3>
              <p
                className="text-sm mt-1"
                style={{ color: 'var(--text-secondary)' }}
              >
                {world.tagline}
              </p>
            </div>

            {/* Description */}
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {world.description}
            </p>

            {/* Progress (for unlocked worlds) */}
            {!isLocked && progress && totalCount > 0 && (
              <div className="flex items-center gap-3 pt-2">
                <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${(completedCount / totalCount) * 100}%`,
                      background: 'var(--accent-green)',
                    }}
                  />
                </div>
                <div
                  className="text-xs font-mono"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {completedCount}/{totalCount}
                </div>
              </div>
            )}
          </div>

          {/* Right icon */}
          {!isLocked && (
            <ChevronRight
              size={24}
              className="flex-shrink-0 mt-1 transition-transform"
              style={{
                color: 'var(--accent-green)',
              }}
            />
          )}
        </div>
      </div>
    </Link>
  )
}
