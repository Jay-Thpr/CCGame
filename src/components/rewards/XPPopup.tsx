'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface XPPopupProps {
  amount: number
  isVisible: boolean
  onComplete?: () => void
}

export function XPPopup({ amount, isVisible, onComplete }: XPPopupProps) {
  useEffect(() => {
    if (!isVisible) return

    const timer = setTimeout(() => {
      onComplete?.()
    }, 1500)

    return () => clearTimeout(timer)
  }, [isVisible, onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: -40, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="fixed bottom-24 left-1/2 transform -translate-x-1/2 pointer-events-none"
        >
          <div
            className="text-xl font-bold font-sans whitespace-nowrap"
            style={{ color: 'var(--accent-green)' }}
          >
            +{amount} XP
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
