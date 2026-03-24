"use client"

import { use, useEffect, useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useGameState } from "@/hooks/useGameState"
import { useChallenge } from "@/hooks/useChallenge"
import { useTimer } from "@/hooks/useTimer"
import { getChallenge } from "@/lib/challenges"
import { TerminalWindow } from "@/components/terminal/TerminalWindow"
import { TerminalOutput } from "@/components/terminal/TerminalOutput"
import { TerminalInput } from "@/components/terminal/TerminalInput"
import { TokenMeter } from "@/components/terminal/TokenMeter"
import { SelectInput } from "@/components/terminal/SelectInput"
import { SequenceInput } from "@/components/terminal/SequenceInput"
import { ChallengeMetadata } from "@/components/dashboard/ChallengeMetadata"
import { XPBar } from "@/components/dashboard/XPBar"
import { StreakCounter } from "@/components/dashboard/StreakCounter"
import { StatsPanel } from "@/components/dashboard/StatsPanel"
import { ReplayPanel } from "@/components/replay/ReplayPanel"
import { XPPopup } from "@/components/rewards/XPPopup"
import { BadgeNotification } from "@/components/rewards/BadgeNotification"
import { Button } from "@/components/ui/button"
import { Challenge, EvaluationResult } from "@/lib/types"

interface PageProps {
  params: Promise<{ challengeId: string }>
}

type FeedbackType = "success" | "error" | "hint" | "neutral"

export default function ChallengePage({ params }: PageProps) {
  const { challengeId } = use(params)
  const router = useRouter()
  const { gameState, isLoading: gameStateLoading, completeChallenge } = useGameState()
  const {
    challenge,
    currentInput,
    selectedOptions,
    sequenceOrder,
    evaluationResult,
    attempts,
    showHint,
    showReplay,
    isComplete,
    earnedXP,
    feedbackMessage,
    setInput,
    selectOption,
    reorderSequence,
    submit,
    resetChallenge,
    nextChallenge,
  } = useChallenge(challengeId)
  const { elapsed, isRunning, startTimer, stopTimer, resetTimer } = useTimer()

  const [mounted, setMounted] = useState(false)
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("neutral")
  const [showXPPopup, setShowXPPopup] = useState(false)
  const [newBadges, setNewBadges] = useState<string[]>([])
  const [prevBadges, setPrevBadges] = useState<string[]>([])
  const [hasStartedTyping, setHasStartedTyping] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Track badge changes
  useEffect(() => {
    if (gameState?.player.badges) {
      setPrevBadges(gameState.player.badges)
    }
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  // Handle evaluation result feedback
  useEffect(() => {
    if (evaluationResult) {
      stopTimer()

      if (evaluationResult.isCorrect) {
        setFeedbackType("success")
        setShowXPPopup(true)

        // Check for new badges
        if (gameState?.player.badges) {
          const newly = gameState.player.badges.filter((b) => !prevBadges.includes(b))
          setNewBadges(newly)
        }

        // Complete challenge in game state
        completeChallenge(challengeId, earnedXP || 0)
      } else {
        setFeedbackType("error")

        // Show hint after 2 failed attempts
        if (attempts >= 2) {
          // Hint is controlled by useChallenge hook
        }
      }
    }
  }, [evaluationResult, attempts, earnedXP, gameState?.player.badges])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Enter to submit (if input is focused)
      if (e.key === "Enter" && document.activeElement === inputRef.current) {
        e.preventDefault()
        submit()
      }

      // Escape to clear input
      if (e.key === "Escape") {
        setInput("")
        setHasStartedTyping(false)
      }

      // Tab to show hint (after 2 failed attempts)
      if (e.key === "Tab" && attempts >= 2) {
        e.preventDefault()
        // Hint is shown by useChallenge when attempts >= 2
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [attempts, setInput, submit])

  // Start timer on first keystroke
  const handleFirstKeypress = useCallback(() => {
    if (!hasStartedTyping && !isRunning) {
      setHasStartedTyping(true)
      startTimer()
    }
  }, [hasStartedTyping, isRunning, startTimer])

  // Loading state
  if (!mounted || gameStateLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)" }}
      >
        <div className="text-center">
          <div className="text-xl font-bold mb-2">Loading Challenge...</div>
          <div className="animate-pulse text-foreground/60">Please wait</div>
        </div>
      </div>
    )
  }

  if (!gameState || !challenge) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--background)", color: "var(--foreground)" }}
      >
        <div className="text-center">
          <p className="mb-4">Challenge not found</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Render input component based on challenge type
  const renderInput = () => {
    switch (challenge.type) {
      case "terminal-command":
      case "prompt-builder":
      case "spot-the-bug":
      case "token-optimizer":
        return (
          <div className="space-y-3">
            <TerminalInput
              ref={inputRef}
              value={currentInput}
              onChange={(value) => {
                setInput(value)
                handleFirstKeypress()
              }}
              onSubmit={submit}
              placeholder={`Enter your ${challenge.type === "prompt-builder" ? "prompt" : "command"}...`}
              disabled={isComplete}
            />
            {challenge.type === "token-optimizer" && (
              <TokenMeter value={currentInput.length} max={challenge.tokenLimit || 500} />
            )}
          </div>
        )

      case "decision":
        return (
          <SelectInput
            options={challenge.options || []}
            selected={selectedOptions}
            onSelect={selectOption}
            disabled={isComplete}
          />
        )

      case "sequence":
        return (
          <SequenceInput
            items={challenge.sequenceItems || []}
            order={sequenceOrder}
            onReorder={reorderSequence}
            disabled={isComplete}
          />
        )

      default:
        return null
    }
  }

  // Feedback color
  const feedbackColorClass = {
    success: "text-green-400",
    error: "text-red-400",
    hint: "text-yellow-400",
    neutral: "text-foreground/70",
  }[feedbackType]

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--background)", color: "var(--foreground)" }}
    >
      {/* Top Navigation */}
      <nav className="border-b border-foreground/10 sticky top-0 z-10 bg-background/80 backdrop-blur-sm px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href={`/world/${challenge.worldId}`}
            className="flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
          >
            ← Back to World
          </Link>
          <span className="text-sm font-medium">{challenge.title}</span>
          <div className="text-sm text-foreground/60">
            {elapsed}s {isRunning && <span className="inline-block ml-2 animate-pulse">⏱</span>}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[60%_1fr] gap-6">
          {/* Left Panel - Terminal */}
          <div className="space-y-4">
            <TerminalWindow context={challenge.scenario.context}>
              {/* Scenario Output */}
              <TerminalOutput text={challenge.scenario.description} />

              {/* Spacer */}
              <div className="my-4 text-foreground/40">---</div>

              {/* Input Section */}
              <div className="space-y-3">
                {renderInput()}

                {/* Feedback Message */}
                {feedbackMessage && (
                  <div className={`text-sm p-2 rounded border border-foreground/20 ${feedbackColorClass}`}>
                    {feedbackMessage}
                  </div>
                )}

                {/* Show hint */}
                {showHint && attempts >= 2 && (
                  <div className="p-3 rounded border border-yellow-500/30 bg-yellow-500/10 text-yellow-100">
                    <div className="text-xs font-semibold mb-1">💡 Hint</div>
                    <p className="text-sm">{challenge.hint}</p>
                  </div>
                )}

                {/* Show replay button after 5 attempts */}
                {attempts >= 5 && !isComplete && (
                  <div className="p-3 rounded border border-blue-500/30 bg-blue-500/10 text-blue-100">
                    <p className="text-sm">
                      Need help? Check the replay to see how to solve this challenge.
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                {!isComplete && (
                  <Button
                    onClick={submit}
                    disabled={
                      currentInput === "" && selectedOptions.length === 0 && sequenceOrder.length === 0
                    }
                    className="w-full font-mono mt-4"
                  >
                    Submit (Enter)
                  </Button>
                )}

                {/* Complete State */}
                {isComplete && (
                  <div className="space-y-3">
                    <div className="p-3 rounded border border-green-500/30 bg-green-500/10">
                      <p className="text-green-300 font-semibold">✓ Challenge Complete!</p>
                      {earnedXP && earnedXP > 0 && (
                        <p className="text-sm text-green-200 mt-1">+{earnedXP} XP earned</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          resetChallenge()
                          setHasStartedTyping(false)
                          setFeedbackType("neutral")
                          resetTimer()
                        }}
                        variant="outline"
                        className="flex-1"
                      >
                        Retry
                      </Button>
                      <Button
                        onClick={() => {
                          nextChallenge()
                            ? router.push(`/challenge/${nextChallenge()?.id}`)
                            : router.push(`/world/${challenge.worldId}`)
                        }}
                        className="flex-1"
                      >
                        Next Challenge →
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TerminalWindow>
          </div>

          {/* Right Panel - Stats & Metadata */}
          <div className="space-y-4">
            <ChallengeMetadata
              title={challenge.title}
              type={challenge.type}
              difficulty={challenge.difficulty}
            />

            <XPBar
              currentXP={gameState.player.currentLevelXP}
              nextLevelXP={gameState.player.nextLevelXP}
              level={gameState.player.level}
            />

            <StreakCounter streak={gameState.player.streak} />

            <StatsPanel
              attempts={attempts}
              elapsed={elapsed}
              tokens={
                challenge.type === "token-optimizer"
                  ? currentInput.length
                  : undefined
              }
              tokenLimit={challenge.tokenLimit}
            />

            {/* Additional Info */}
            <div className="p-4 rounded border border-foreground/10 bg-foreground/5 space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-foreground/80 mb-2">
                  Type
                </h4>
                <p className="text-xs text-foreground/60 font-mono">
                  {challenge.type}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-foreground/80 mb-2">
                  Difficulty
                </h4>
                <p className="text-xs text-foreground/60">
                  {challenge.difficulty === "easy"
                    ? "⭐ Easy"
                    : challenge.difficulty === "medium"
                      ? "⭐⭐ Medium"
                      : "⭐⭐⭐ Hard"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Replay Panel */}
      {showReplay && isComplete && (
        <ReplayPanel
          steps={evaluationResult?.replaySteps || []}
          onClose={() => {}}
        />
      )}

      {/* Reward Notifications */}
      {showXPPopup && earnedXP && (
        <XPPopup amount={earnedXP} onComplete={() => setShowXPPopup(false)} />
      )}

      {newBadges.length > 0 && (
        <BadgeNotification badges={newBadges} />
      )}
    </div>
  )
}
