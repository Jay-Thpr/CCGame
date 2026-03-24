'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Palette } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ThemeUnlockProps {
  themeName: string
  isVisible: boolean
  onDismiss?: () => void
}

export function ThemeUnlock({
  themeName,
  isVisible,
  onDismiss,
}: ThemeUnlockProps) {
  useEffect(() => {
    if (!isVisible) return

    const timer = setTimeout(() => {
      onDismiss?.()
    }, 4000)

    return () => clearTimeout(timer)
  }, [isVisible, onDismiss])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="fixed inset-x-0 top-0 z-50"
        >
          <div
            className={cn(
              'relative overflow-hidden rounded-b-lg border-b-2 p-6',
              'backdrop-blur-md shadow-xl'
            )}
            style={{
              background:
                'linear-gradient(135deg, rgba(74, 222, 128, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)',
              borderColor: 'var(--accent-green)',
            }}
          >
            {/* Animated gradient border */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  'linear-gradient(90deg, transparent, var(--accent-green), transparent)',
                animation: 'shimmer 2s infinite',
              }}
            />

            <div className="relative flex items-center gap-4">
              <Palette
                size={32}
                style={{ color: 'var(--accent-green)' }}
                className="flex-shrink-0"
              />
              <div className="flex-1">
                <h3
                  className="text-lg font-bold font-sans uppercase tracking-wider"
                  style={{ color: 'var(--accent-green)' }}
                >
                  New Theme Unlocked
                </h3>
                <p
                  className="text-base mt-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {themeName}
                </p>
              </div>
            </div>

            <style jsx>{`
              @keyframes shimmer {
                0% {
                  transform: translateX(-100%);
                }
                100% {
                  transform: translateX(100%);
                }
              }
            `}</style>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
