'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface XPPopupProps {
  amount: number
  isVisible: boolean
  onComplete?: () => void
}

export function XPPopup({ amount, isVisible, onComplete }: XPPopupProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!isVisible) {
      setVisible(false)
      return
    }

    setVisible(true)
    const timer = setTimeout(() => {
      setVisible(false)
      onComplete?.()
    }, 1800)

    return () => clearTimeout(timer)
  }, [isVisible, onComplete])

  if (!visible) return null

  return (
    <div
      className={cn(
        'pointer-events-none fixed left-1/2 top-1/3 z-50 -translate-x-1/2',
        'animate-float-up'
      )}
    >
      <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-surface/90 px-5 py-2.5 shadow-xl backdrop-blur-sm">
        <span className="terminal-glow font-mono text-2xl font-bold tabular-nums text-primary">
          +{amount}
        </span>
        <span className="font-mono text-sm text-primary/80">XP</span>
      </div>
    </div>
  )
}
