"use client"

import { use, useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useGameState } from "@/hooks/useGameState"
import { useChallenge } from "@/hooks/useChallenge"
import { useTimer } from "@/hooks/useTimer"
import { TerminalWindow } from "@/components/terminal/TerminalWindow"
import { TerminalOutput } from "@/components/terminal/TerminalOutput"
import { TerminalInput } from "@/components/terminal/TerminalInput"
import { TokenMeter } from "@/components/terminal/TokenMeter"
import { SelectInput } from "@/components/terminal/SelectInput"
import { SequenceInput } from "@/components/terminal/SequenceInput"
import { ChallengeDashboard } from "@/components/dashboard/ChallengeDashboard"
import { ReplayPanel } from "@/components/replay/ReplayPanel"
import { XPPopup } from "@/components/rewards/XPPopup"
import { BadgeNotification } from "@/components/rewards/BadgeNotification"
import { ThemeUnlock } from "@/components/rewards/ThemeUnlock"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PageProps {
  params: Promise<{ challengeId: string }>
}

type FeedbackType = "success" | "error" | "hint" | "neutral"

export default function ChallengePage({ params }: PageProps) {
  const { challengeId } = use(params)
  const router = useRouter()
  const {
    gameState,
    isLoading: gameStateLoading,
    completeChallenge,
    newlyUnlockedTheme,
    dismissThemeUnlock,
  } = useGameState()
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
    hintViewed,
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
  const [currentBadgeIndex, setCurrentBadgeIndex] = useState(0)
  const [isFailed, setIsFailed] = useState(false)
  const [hasStartedTyping, setHasStartedTyping] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Handle evaluation result feedback
  useEffect(() => {
    if (evaluationResult) {
      stopTimer()

      if (evaluationResult.status === 'success') {
        setFeedbackType("success")
        setShowXPPopup(true)

        const prevBadges = gameState?.player.badges ? [...gameState.player.badges] : []

        if (challenge) {
          completeChallenge(challengeId, challenge.worldId, {
            xp: earnedXP || 0,
            oneShot: attempts === 1,
            speedBonus: elapsed <= challenge.rewards.speedThresholdSeconds,
            tokenEfficiencyRating: evaluationResult.tokenEfficiency,
            attempts,
            hintViewed,
          })
        }

        if (gameState?.player.badges) {
          const newly = gameState.player.badges.filter((b) => !prevBadges.includes(b))
          setNewBadges(newly)
        }
      } else {
        setFeedbackType("error")
        if (attempts >= 5) {
          setIsFailed(true)
        }
      }
    }
  }, [evaluationResult])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInput("")
        setHasStartedTyping(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [setInput])

  // Start timer on first keystroke
  const handleFirstKeypress = useCallback(() => {
    if (!hasStartedTyping && !isRunning) {
      setHasStartedTyping(true)
      startTimer()
    }
  }, [hasStartedTyping, isRunning, startTimer])

  // Check if current input contains anti-keywords
  const hasAntiKeyword =
    challenge &&
    currentInput.length > 0 &&
    challenge.evaluation.antiKeywords.some((kw) =>
      currentInput.toLowerCase().includes(kw.toLowerCase())
    )

  // Loading state
  if (!mounted || gameStateLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
            Loading Challenge
          </div>
          <div className="h-1 w-32 overflow-hidden rounded-full bg-secondary/50 mx-auto">
            <div className="h-full w-1/2 bg-primary animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  if (!gameState || !challenge) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <p className="mb-4 text-muted-foreground">Challenge not found</p>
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
              value={currentInput}
              onChange={(value) => setInput(value)}
              onSubmit={() => submit(elapsed)}
              onFirstKeypress={handleFirstKeypress}
              placeholder={`Enter your ${challenge.type === "prompt-builder" ? "prompt" : "command"}...`}
              disabled={isComplete}
            />
            {challenge.type === "token-optimizer" && (
              <TokenMeter
                currentLength={currentInput.length}
                optimalLength={challenge.rewards.tokenBudget}
                hasAntiKeyword={hasAntiKeyword ?? false}
              />
            )}
          </div>
        )

      case "decision":
        return (
          <SelectInput
            options={(challenge.input as any).options || []}
            selected={currentInput || null}
            onSelect={selectOption}
            disabled={isComplete}
          />
        )

      case "sequence":
        return (
          <SequenceInput
            items={(challenge.input as any).items || []}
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
    success: "text-primary",
    error: "text-destructive",
    hint: "text-warning",
    neutral: "text-muted-foreground",
  }[feedbackType]

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Minimal header */}
      <header className="border-b border-border/30 bg-surface/50 px-5 py-2.5 sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href={`/world/${challenge.worldId}`}
            className="flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>back</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
              {challenge.worldId}
            </span>
            <span className="text-muted-foreground/30">|</span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
              {challenge.title}
            </span>
            {isRunning && (
              <>
                <span className="text-muted-foreground/30">|</span>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground/60">
                  {elapsed}s
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Split layout */}
      <main className="flex flex-1">
        {/* Terminal - 60% */}
        <div className="flex w-[60%] flex-col border-r border-border/30 p-4">
          <div className="flex-1">
            <TerminalWindow context={challenge.scenario.context}>
              {/* Scenario Output */}
              <TerminalOutput text={challenge.scenario.description} isStreaming={true} />

              {/* Divider */}
              <div className="my-4 font-mono text-muted-foreground/30">---</div>

              {/* Input Section */}
              <div className="space-y-3">
                {renderInput()}

                {/* Feedback Message */}
                {feedbackMessage && (
                  <div
                    className={cn(
                      'text-sm p-3 rounded border border-border/30 font-mono',
                      feedbackColorClass
                    )}
                  >
                    {feedbackMessage}
                  </div>
                )}

                {/* Show hint */}
                {showHint && attempts >= 2 && challenge.scenario.hint && (
                  <div className="p-3 rounded border border-warning/30 bg-warning/5">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-warning mb-1">
                      Hint
                    </div>
                    <p className="font-mono text-xs text-foreground/80 leading-relaxed">
                      {challenge.scenario.hint}
                    </p>
                  </div>
                )}

                {/* Show replay suggestion after 5 attempts */}
                {attempts >= 5 && !isComplete && (
                  <div className="p-3 rounded border border-primary/20 bg-primary/5">
                    <p className="font-mono text-xs text-foreground/80">
                      Check the Skill Comparison below to see the optimal approach.
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                {!isComplete && (
                  <button
                    onClick={() => submit(elapsed)}
                    disabled={
                      currentInput === "" &&
                      selectedOptions.length === 0 &&
                      sequenceOrder.length === 0
                    }
                    className="group flex w-full items-center justify-center gap-2 rounded bg-primary py-2.5 font-mono text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed mt-4"
                  >
                    <span>Submit</span>
                    <kbd className="ml-1 rounded bg-primary-foreground/20 px-1.5 py-0.5 font-mono text-[10px]">
                      ↵
                    </kbd>
                  </button>
                )}

                {/* Complete State */}
                {isComplete && (
                  <div className="space-y-3">
                    <div className="p-3 rounded border border-primary/30 bg-primary/5">
                      <p className="font-mono text-xs text-primary font-medium">
                        Challenge Complete
                      </p>
                      {earnedXP && earnedXP > 0 && (
                        <p className="font-mono text-xs text-muted-foreground mt-1">
                          +{earnedXP} XP earned
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          resetChallenge()
                          setHasStartedTyping(false)
                          setFeedbackType("neutral")
                          setIsFailed(false)
                          resetTimer()
                        }}
                        variant="outline"
                        className="flex-1 font-mono text-xs"
                      >
                        Retry
                      </Button>
                      <Button
                        onClick={() => {
                          const next = nextChallenge()
                          if (next) {
                            router.push(`/challenge/${next}`)
                          } else {
                            router.push(`/world/${challenge.worldId}`)
                          }
                        }}
                        className="flex-1 font-mono text-xs"
                      >
                        Next →
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TerminalWindow>
          </div>
        </div>

        {/* Dashboard - 40% */}
        <div className="flex w-[40%] flex-col p-4">
          <div className="flex-1">
            <ChallengeDashboard
              challenge={challenge}
              gameState={gameState}
              attempts={attempts}
              elapsed={elapsed}
              showHint={showHint}
              hintText={challenge.scenario.hint}
              onSubmit={() => submit(elapsed)}
              inputDisabled={isComplete}
            />
          </div>
        </div>
      </main>

      {/* Replay Panel */}
      {challenge && (
        <ReplayPanel
          badExample={challenge.replay.badExample}
          goodExample={challenge.replay.goodExample}
          insight={challenge.replay.insight}
          isVisible={showReplay && (isComplete || isFailed)}
        />
      )}

      {/* XP Popup */}
      {earnedXP !== null && (
        <XPPopup
          amount={earnedXP}
          isVisible={showXPPopup}
          onComplete={() => setShowXPPopup(false)}
        />
      )}

      {/* Badge Notifications */}
      {newBadges.length > 0 && currentBadgeIndex < newBadges.length && (
        <BadgeNotification
          badgeId={newBadges[currentBadgeIndex]}
          isVisible={true}
          onDismiss={() => setCurrentBadgeIndex((i) => i + 1)}
        />
      )}

      {/* Theme unlock notification */}
      <ThemeUnlock
        themeName={newlyUnlockedTheme ?? ""}
        isVisible={newlyUnlockedTheme !== null}
        onDismiss={dismissThemeUnlock}
      />
    </div>
  )
}
