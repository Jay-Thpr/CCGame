'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface WelcomeScreenProps {
  onBegin: () => void
}

export function WelcomeScreen({ onBegin }: WelcomeScreenProps) {
  const [displayedText, setDisplayedText] = useState('')
  const fullText = 'Welcome. Let\'s learn Claude Code.'
  const typingSpeed = 50

  useEffect(() => {
    if (displayedText.length < fullText.length) {
      const timer = setTimeout(() => {
        setDisplayedText(fullText.slice(0, displayedText.length + 1))
      }, typingSpeed)

      return () => clearTimeout(timer)
    }
  }, [displayedText])

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--bg)' }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl w-full space-y-12"
      >
        {/* Main heading with typing animation */}
        <div className="space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold font-sans tracking-tight leading-tight">
            <span style={{ color: 'var(--text-primary)' }}>
              {displayedText}
            </span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              style={{ color: 'var(--accent-green)' }}
            >
              _
            </motion.span>
          </h1>

          <div className="space-y-3">
            <p
              className="text-lg"
              style={{ color: 'var(--text-secondary)' }}
            >
              Master the advanced techniques and workflows that make Claude Code
              developers unstoppable.
            </p>
            <p
              className="text-base"
              style={{ color: 'var(--text-muted)' }}
            >
              7 worlds. 35+ challenges. Learn by doing.
            </p>
          </div>
        </div>

        {/* Begin button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <button
            onClick={onBegin}
            className={cn(
              'w-full md:w-auto px-8 py-4 rounded-lg font-semibold',
              'text-base uppercase tracking-wider',
              'transition-all duration-200',
              'hover:shadow-lg hover:shadow-green-500/30',
              'active:scale-95'
            )}
            style={{
              background: 'var(--accent-green)',
              color: 'var(--bg)',
              border: '2px solid var(--accent-green)',
            }}
          >
            Begin
          </button>
        </motion.div>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="pt-8 border-t"
          style={{ borderColor: 'var(--terminal-border)' }}
        >
          <p
            className="text-xs tracking-widest uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            This is a learning game powered by Claude
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}
