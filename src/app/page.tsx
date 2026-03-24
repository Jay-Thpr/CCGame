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

const THEMES = [
  { id: "default", name: "Default" },
  { id: "hacker", name: "Hacker" },
  { id: "cyberpunk", name: "Cyberpunk" },
  { id: "solarized", name: "Solarized" },
  { id: "dracula", name: "Dracula" },
]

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
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <div className="text-center">
          <div className="text-2xl font-bold mb-4">Claude Code — The Game</div>
          <div className="animate-pulse text-foreground/60">Initializing...</div>
        </div>
      </div>
    )
  }

  // Show welcome screen for first-time players
  if (!gameState) {
    return (
      <div style={{ background: "var(--background)" }}>
        <WelcomeScreen onBegin={() => {}} />
      </div>
    )
  }

  const level = gameState.player.level
  const totalXP = gameState.player.totalXP
  const unlockedThemes = gameState.player.unlockedThemes

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      {/* Header */}
      <header className="border-b border-foreground/10 sticky top-0 z-10 bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Claude Code — The Game</h1>
            <div className="text-sm text-foreground/60 mt-1">
              Level {level} · {totalXP} XP
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Theme Selector */}
            <div className="flex items-center gap-2">
              <label className="text-sm text-foreground/70">Theme:</label>
              <Select
                defaultValue={gameState.player.activeTheme || "default"}
                onValueChange={(theme) => setActiveTheme(theme)}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {THEMES.map((theme) => (
                    <SelectItem key={theme.id} value={theme.id}>
                      {theme.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reset Progress Button */}
            <div className="relative">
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
                  onClick={() => setShowReset(true)}
                >
                  Reset Progress
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-2">Select a World</h2>
          <p className="text-foreground/70">
            Master Claude Code by completing challenges in each world.
          </p>
        </div>

        <WorldMap
          worlds={WORLDS}
          worldProgress={gameState.worlds}
          playerLevel={gameState.player.level}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-foreground/10 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-foreground/60">
          <p>
            Learn Claude Code through hands-on challenges. Build real skills,
            one world at a time.
          </p>
        </div>
      </footer>
    </div>
  )
}
