'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ReplayColumn } from './ReplayColumn'
import { InsightBar } from './InsightBar'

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

export function ReplayPanel({
  badExample,
  goodExample,
  insight,
  isVisible,
}: ReplayPanelProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 border-t rounded-t-xl',
            'max-h-[75vh] overflow-y-auto'
          )}
          style={{
            borderColor: 'var(--terminal-border)',
            background: 'var(--surface)',
          }}
        >
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <h2
                className="text-2xl font-bold font-sans tracking-tight"
                style={{ color: 'var(--accent-green)' }}
              >
                Replay: Without vs With This Skill
              </h2>
              <p
                className="text-sm"
                style={{ color: 'var(--text-secondary)' }}
              >
                See the impact of this skill on your approach
              </p>
            </div>

            {/* Two-column comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ReplayColumn
                type="bad"
                prompt={badExample.prompt}
                simulatedResponse={badExample.simulatedResponse}
                tokensUsed={badExample.tokensUsed}
                roundsNeeded={badExample.roundsNeeded}
              />
              <ReplayColumn
                type="good"
                prompt={goodExample.prompt}
                simulatedResponse={goodExample.simulatedResponse}
                tokensUsed={goodExample.tokensUsed}
                roundsNeeded={goodExample.roundsNeeded}
              />
            </div>

            {/* Insight bar */}
            <InsightBar insight={insight} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
