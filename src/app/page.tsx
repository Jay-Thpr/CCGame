"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useGameState } from "@/hooks/useGameState"
import { WelcomeScreen } from "@/components/WelcomeScreen"
import { WorldMap } from "@/components/world/WorldMap"
import { WORLDS } from "@/lib/worlds"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getUnlockedThemes } from "@/lib/themes"
import { getXPProgress } from "@/lib/xp"

export default function HomePage() {
  const { gameState, isLoading, resetGameState, setActiveTheme } = useGameState()
  const [mounted, setMounted] = useState(false)
  const [showReset, setShowReset] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Show loading state
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
            Initializing
          </div>
          <div className="h-1 w-32 overflow-hidden rounded-full bg-secondary/50 mx-auto">
            <div className="h-full w-1/2 bg-primary animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  // Show welcome screen for first-time players
  if (!gameState) {
    return (
      <div className="bg-background">
        <WelcomeScreen onBegin={() => {}} />
      </div>
    )
  }

  const { player } = gameState
  const xpProgress = getXPProgress(player.totalXP) * 100
  const unlockedThemes = getUnlockedThemes(player.level)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-surface sticky top-0 z-10">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5">
            <span className="font-mono text-cmd-prefix">$</span>
            <span className="font-mono text-sm font-medium tracking-tight text-foreground">
              claude-code
            </span>
          </Link>

          {/* Stats */}
          <div className="flex items-center gap-6">
            {/* Level with XP bar */}
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end gap-0.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Level {player.level}
                </span>
                <div className="h-1 w-20 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="h-4 w-px bg-border" />

            {/* Total XP */}
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-sm tabular-nums text-foreground">
                {player.totalXP.toLocaleString()}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                xp
              </span>
            </div>

            {/* Streak */}
            {player.streakCount > 0 && (
              <>
                <div className="h-4 w-px bg-border" />
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-sm tabular-nums text-accent">
                    {player.streakCount}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    streak
                  </span>
                </div>
              </>
            )}

            <div className="h-4 w-px bg-border" />

            {/* Theme Selector */}
            <Select
              defaultValue={player.activeTheme || "default"}
              onValueChange={(theme) => setActiveTheme(theme)}
            >
              <SelectTrigger className="w-[120px] h-7 font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {unlockedThemes.map((theme) => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Reset Progress Button */}
            {showReset ? (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    resetGameState()
                    setShowReset(false)
                  }}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowReset(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="font-mono text-xs"
                onClick={() => setShowReset(true)}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Page header */}
        <div className="mb-10">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Training Grounds
          </div>
          <h1 className="text-2xl font-medium text-foreground">World Map</h1>
        </div>

        <WorldMap
          worlds={WORLDS}
          worldProgress={gameState.worlds}
          playerLevel={player.level}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-border/30 mt-12">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Master Claude Code through hands-on challenges
          </p>
        </div>
      </footer>
    </div>
  )
}
