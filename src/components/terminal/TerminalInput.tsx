'use client'

import { useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface TerminalInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  placeholder: string
  disabled?: boolean
  onFirstKeypress?: () => void
}

export function TerminalInput({
  value,
  onChange,
  onSubmit,
  placeholder,
  disabled = false,
  onFirstKeypress,
}: TerminalInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const firstKeypressTracked = useRef(false)

  useEffect(() => {
    // Auto-focus on mount
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!firstKeypressTracked.current && e.key !== 'Tab') {
      firstKeypressTracked.current = true
      onFirstKeypress?.()
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      onSubmit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onChange('')
    }
  }

  return (
    <div className={cn('flex items-center gap-1 font-mono text-sm')}>
      <span style={{ color: 'var(--accent-green)' }}>$</span>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          'flex-1 bg-transparent border-none outline-none',
          'font-mono text-sm',
          'placeholder:text-opacity-40',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{
          color: 'var(--text-primary)',
          caretColor: 'var(--accent-green)',
          placeholderColor: 'var(--text-secondary)',
        }}
        autoComplete="off"
        spellCheck="false"
      />
    </div>
  )
}
