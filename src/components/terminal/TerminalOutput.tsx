'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface TerminalOutputProps {
  text: string
  isStreaming?: boolean
  onComplete?: () => void
}

export function TerminalOutput({
  text,
  isStreaming = false,
  onComplete,
}: TerminalOutputProps) {
  const [visibleCharCount, setVisibleCharCount] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!isStreaming) {
      setVisibleCharCount(text.length)
      setIsComplete(true)
      return
    }

    setVisibleCharCount(0)
    setIsComplete(false)
    let currentIndex = 0
    const interval = setInterval(() => {
      currentIndex += 1
      if (currentIndex >= text.length) {
        setVisibleCharCount(text.length)
        setIsComplete(true)
        clearInterval(interval)
        onComplete?.()
      } else {
        setVisibleCharCount(currentIndex)
      }
    }, 20)

    return () => clearInterval(interval)
  }, [text, isStreaming, onComplete])

  const visibleText = text.substring(0, visibleCharCount)
  const lines = visibleText.split('\n')

  return (
    <div className="space-y-0 whitespace-pre-wrap break-words">
      {lines.map((line, lineIdx) => (
        <div
          key={lineIdx}
          className="font-mono text-sm"
          style={{ color: 'var(--text-primary)' }}
        >
          {line}
          {/* Blinking cursor on last line if streaming */}
          {isStreaming && !isComplete && lineIdx === lines.length - 1 && (
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-2 h-4 ml-0.5 -mb-0.5"
              style={{ background: 'var(--terminal-cursor)' }}
            />
          )}
        </div>
      ))}
    </div>
  )
}
