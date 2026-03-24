'use client'

import { useRouter } from 'next/navigation'
import { WorldCard } from './WorldCard'
import type { WorldInfo, WorldProgress } from '@/lib/types'

interface WorldMapProps {
  worlds: WorldInfo[]
  worldProgress: Record<string, WorldProgress>
  playerLevel: number
}

export function WorldMap({ worlds, worldProgress, playerLevel }: WorldMapProps) {
  const router = useRouter()

  const completedCount = worlds.reduce((acc, world) => {
    const wp = worldProgress[world.id]
    return (
      acc +
      Object.values(wp?.challenges ?? {}).filter((c) => c.status === 'complete').length
    )
  }, 0)

  // Estimate total challenges (5 per world)
  const totalCount = worlds.length * 5

  return (
    <div>
      {/* World grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {worlds.map((world) => (
          <WorldCard
            key={world.id}
            world={world}
            progress={worldProgress[world.id]}
            playerLevel={playerLevel}
            onClick={() => router.push(`/world/${world.id}`)}
          />
        ))}
      </div>

      {/* Stats footer */}
      <div className="mt-12 rounded-md border border-border/50 bg-surface">
        <div className="grid grid-cols-3 divide-x divide-border/30">
          <div className="px-6 py-5 text-center">
            <span className="block font-mono text-2xl tabular-nums text-primary">
              {completedCount}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Completed
            </span>
          </div>
          <div className="px-6 py-5 text-center">
            <span className="block font-mono text-2xl tabular-nums text-foreground">
              {totalCount}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Total
            </span>
          </div>
          <div className="px-6 py-5 text-center">
            <span className="block font-mono text-2xl tabular-nums text-accent">
              {playerLevel}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Level
            </span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Overall Progress
          </span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
          </span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-secondary/50">
          <div
            className="h-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  )
}
