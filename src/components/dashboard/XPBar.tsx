'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { getLevelFromXP, getXPProgress, getXPToNextLevel } from '@/lib/xp'

interface XPBarProps {
  totalXP: number
  animate?: boolean
}

export function XPBar({ totalXP, animate = true }: XPBarProps) {
  const [displayXP, setDisplayXP] = useState(totalXP)
  const currentLevel = getLevelFromXP(totalXP)
  const progressPercent = getXPProgress(totalXP) * 100
  const xpToNext = getXPToNextLevel(totalXP)

  useEffect(() => {
    if (!animate) {
      setDisplayXP(totalXP)
      return
    }

    const startXP = displayXP
    const diff = totalXP - startXP
    const duration = 600

    if (diff === 0) return

    const startTime = Date.now()
    let animationFrame: NodeJS.Timeout

    const updateDisplay = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      setDisplayXP(Math.round(startXP + diff * progress))

      if (progress < 1) {
        animationFrame = setTimeout(updateDisplay, 16)
      }
    }

    updateDisplay()
    return () => clearTimeout(animationFrame)
  }, [totalXP, animate, displayXP])

  return (
    <div className="space-y-3">
      {/* Level display */}
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <span
            className="text-2xl font-bold font-sans"
            style={{ color: 'var(--accent-green)' }}
          >
            Level {currentLevel}
          </span>
          <span
            className="text-xs font-mono"
            style={{ color: 'var(--text-secondary)' }}
          >
            {displayXP.toLocaleString()} XP
          </span>
        </div>
        <span
          className="text-xs font-mono"
          style={{ color: 'var(--text-muted)' }}
        >
          {xpToNext} to next
        </span>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Progress value={progressPercent} />
        </motion.div>

        {/* Progress text */}
        <div className="flex justify-between">
          <span
            className="text-xs font-mono"
            style={{ color: 'var(--text-muted)' }}
          >
            {Math.round(progressPercent)}% to next level
          </span>
        </div>
      </div>
    </div>
  )
}
