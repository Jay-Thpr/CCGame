'use client'

import { Minus, Check } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

interface ReplayPanelProps {
  badExample: {
    prompt: string
    simulatedResponse: string
    tokensUsed: number
    roundsNeeded: number
  }
  goodExample: {
    prompt: string
    simulatedResponse: string
    tokensUsed: number
    roundsNeeded: number
  }
  insight: string
  isVisible: boolean
}

export function ReplayPanel({ badExample, goodExample, insight, isVisible }: ReplayPanelProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed inset-x-0 bottom-0 z-50"
        >
          <div className="mx-auto max-w-5xl">
            {/* Glass effect backdrop */}
            <div className="rounded-t-lg border border-b-0 border-border/30 bg-surface/95 shadow-2xl backdrop-blur-sm">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border/30 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium text-foreground">
                    Skill Comparison
                  </span>
                  <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                    Complete
                  </span>
                </div>
              </div>

              {/* Comparison Grid */}
              <div className="grid grid-cols-2">
                {/* Without Skill */}
                <div className="border-r border-border/30 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Minus className="h-3.5 w-3.5 text-destructive" />
                    <span className="font-mono text-xs uppercase tracking-wider text-destructive">
                      Without skill
                    </span>
                  </div>

                  <div className="space-y-4">
                    {/* Prompt */}
                    <div>
                      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                        Prompt
                      </span>
                      <div className="rounded border border-border/30 bg-destructive/5 p-3">
                        <p className="font-mono text-xs leading-relaxed text-foreground/80">
                          {badExample.prompt}
                        </p>
                      </div>
                    </div>

                    {/* Response */}
                    <div>
                      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                        Response
                      </span>
                      <div className="max-h-24 overflow-y-auto rounded border border-border/30 bg-destructive/5 p-3">
                        <p className="font-mono text-xs leading-relaxed text-foreground/80">
                          {badExample.simulatedResponse}
                        </p>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-6">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                          Tokens
                        </span>
                        <span className="font-mono text-lg tabular-nums text-destructive">
                          {badExample.tokensUsed}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                          Rounds
                        </span>
                        <span className="font-mono text-lg tabular-nums text-destructive">
                          {badExample.roundsNeeded}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* With Skill */}
                <div className="p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-primary" />
                    <span className="font-mono text-xs uppercase tracking-wider text-primary">
                      With skill
                    </span>
                  </div>

                  <div className="space-y-4">
                    {/* Prompt */}
                    <div>
                      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                        Prompt
                      </span>
                      <div className="rounded border border-primary/20 bg-glow-primary p-3">
                        <p className="font-mono text-xs leading-relaxed text-foreground/80">
                          {goodExample.prompt}
                        </p>
                      </div>
                    </div>

                    {/* Response */}
                    <div>
                      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                        Response
                      </span>
                      <div className="max-h-24 overflow-y-auto rounded border border-primary/20 bg-glow-primary p-3">
                        <p className="font-mono text-xs leading-relaxed text-foreground/80">
                          {goodExample.simulatedResponse}
                        </p>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-6">
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                          Tokens
                        </span>
                        <span className="font-mono text-lg tabular-nums text-primary">
                          {goodExample.tokensUsed}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
                          Rounds
                        </span>
                        <span className="font-mono text-lg tabular-nums text-primary">
                          {goodExample.roundsNeeded}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Insight */}
              <div className="border-t border-border/30 bg-warning/5 px-5 py-3">
                <p className="text-center font-mono text-xs text-warning">{insight}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
