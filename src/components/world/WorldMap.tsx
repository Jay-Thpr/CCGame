'use client'

import { cn } from '@/lib/utils'
import { WorldCard } from './WorldCard'
import { type WorldInfo, type WorldProgress } from '@/lib/types'

interface WorldMapProps {
  worlds: WorldInfo[]
  worldProgress: Record<string, WorldProgress>
  playerLevel: number
}

export function WorldMap({
  worlds,
  worldProgress,
  playerLevel,
}: WorldMapProps) {
  const completedWorlds = Object.values(worldProgress).filter(
    (wp) => wp.status === 'complete'
  ).length

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <h1
            className="text-5xl font-bold font-sans tracking-tight"
            style={{ color: 'var(--accent-green)' }}
          >
            Claude Code — The Game
          </h1>
          <p
            className="text-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            Master Claude Code, one world at a time
          </p>
        </div>

        {/* Player stats */}
        <div
          className={cn(
            'rounded-lg border p-6 space-y-4',
            'backdrop-blur-sm'
          )}
          style={{
            borderColor: 'var(--terminal-border)',
            background: 'rgba(74, 222, 128, 0.05)',
          }}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <div
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Current Level
              </div>
              <div
                className="text-3xl font-bold font-sans"
                style={{ color: 'var(--accent-green)' }}
              >
                {playerLevel}
              </div>
            </div>
            <div className="space-y-1">
              <div
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Worlds Complete
              </div>
              <div
                className="text-3xl font-bold font-sans"
                style={{ color: 'var(--accent-green)' }}
              >
                {completedWorlds} / {worlds.length}
              </div>
            </div>
            <div className="space-y-1">
              <div
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                Progress
              </div>
              <div
                className="text-3xl font-bold font-sans"
                style={{ color: 'var(--accent-green)' }}
              >
                {Math.round((completedWorlds / worlds.length) * 100)}%
              </div>
            </div>
          </div>
        </div>

        {/* Worlds list */}
        <div className="space-y-4">
          {worlds.map((world, index) => (
            <div key={world.id}>
              <WorldCard
                world={world}
                progress={worldProgress[world.id]}
                index={index}
              />

              {/* Connector line (not shown after last world) */}
              {index < worlds.length - 1 && (
                <div
                  className="ml-6 h-4 w-0.5 mx-auto"
                  style={{ background: 'var(--terminal-border)' }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div
          className="rounded-lg p-4 text-center text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          Complete worlds to unlock the next ones. New worlds arrive with each phase.
        </div>
      </div>
    </div>
  )
}
