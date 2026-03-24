"use client"

import { use } from "react"
import Link from "next/link"
import { useGameState } from "@/hooks/useGameState"
import { getChallengesByWorld } from "@/lib/challenges"
import { WORLDS } from "@/lib/worlds"
import { ChallengeList } from "@/components/world/ChallengeList"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"

interface PageProps {
  params: Promise<{ worldId: string }>
}

export default function WorldPage({ params }: PageProps) {
  const { worldId } = use(params)
  const { gameState, isLoading } = useGameState()

  // Show loading state
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <div className="text-center">
          <div className="text-xl font-bold mb-2">Loading World...</div>
          <div className="animate-pulse text-foreground/60">Please wait</div>
        </div>
      </div>
    )
  }

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
        <div className="text-center">
          <p className="mb-4">Game state not initialized</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Find world from WORLDS
  const world = WORLDS.find((w) => w.id === worldId)

  if (!world) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--background)" }}>
        <div className="text-center">
          <p className="mb-4 text-red-400">World not found</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Check if world is unlocked
  const isUnlocked = gameState.worlds[worldId]?.status !== 'locked'

  if (!isUnlocked) {
    return (
      <div className="min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
        <nav className="border-b border-foreground/10 px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-foreground/70 hover:text-foreground">
            ← Back to Map
          </Link>
        </nav>

        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h1 className="text-3xl font-bold mb-2">World Locked</h1>
          <p className="text-foreground/70 text-lg">
            Complete the previous world to unlock <strong>{world.name}</strong>.
          </p>
          <p className="text-foreground/60 text-sm mt-4">
            Unlock by completing prior challenges
          </p>
        </div>
      </div>
    )
  }

  // Get challenges for this world
  const challenges = getChallengesByWorld(worldId)
  const worldProgress = gameState.worlds[worldId]
  const completedCount = Object.values(worldProgress?.challenges ?? {}).filter(
    (c) => c.status === 'complete'
  ).length
  const totalCount = challenges.length
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className="min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
      {/* Navigation */}
      <nav className="border-b border-foreground/10 sticky top-0 z-10 bg-background/80 backdrop-blur-sm px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
        >
          ← Back to Map
        </Link>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* World Header */}
        <div className="mb-8">
          <div className="text-sm text-foreground/60 mb-2">World {WORLDS.findIndex((w) => w.id === worldId) + 1}</div>
          <h1 className="text-4xl font-bold mb-2">{world.name}</h1>
          <p className="text-lg text-foreground/80">{world.tagline}</p>

          {/* World Description */}
          <div className="mt-6 p-4 rounded-lg border border-foreground/10 bg-foreground/5">
            <p className="text-foreground/90">{world.description}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Progress</h2>
            <span className="text-sm text-foreground/60">
              {completedCount} / {totalCount} challenges
            </span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Challenges */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Challenges</h2>
          <ChallengeList
            challenges={challenges}
            worldProgress={worldProgress || { status: 'locked', challenges: {} }}
            worldId={worldId}
          />
        </div>

        {/* World Complete Message */}
        {completedCount === totalCount && totalCount > 0 && (
          <div className="mt-8 p-6 rounded-lg border border-green-500/30 bg-green-500/10 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <p className="text-lg font-semibold text-green-300">
              {world.name} Complete!
            </p>
            <p className="text-foreground/70 mt-2">
              You've mastered {world.name}. Great work!
            </p>
            {WORLDS.findIndex((w) => w.id === worldId) + 1 < WORLDS.length && (
              <p className="text-sm text-foreground/60 mt-3">
                The next world is now available on the map.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
