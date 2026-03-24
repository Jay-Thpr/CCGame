'use client'

import { cn } from '@/lib/utils'

interface Option {
  id: string
  label: string
}

interface SelectInputProps {
  options: Option[]
  selected: string | null
  onSelect: (id: string) => void
  disabled?: boolean
}

export function SelectInput({
  options,
  selected,
  onSelect,
  disabled = false,
}: SelectInputProps) {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

  return (
    <div className={cn('space-y-2', disabled && 'opacity-50')}>
      {options.map((option, index) => {
        const letter = letters[index] || String(index + 1)
        const isSelected = selected === option.id

        return (
          <button
            key={option.id}
            onClick={() => !disabled && onSelect(option.id)}
            disabled={disabled}
            className={cn(
              'w-full text-left px-3 py-2 rounded border transition-all',
              'font-mono text-sm',
              'hover:bg-opacity-50',
              isSelected
                ? 'border-current'
                : 'border-opacity-30',
              disabled && 'cursor-not-allowed'
            )}
            style={{
              background: isSelected ? 'var(--accent-green)' : 'transparent',
              color: isSelected ? 'var(--background)' : 'var(--text-primary)',
              borderColor: isSelected
                ? 'var(--accent-green)'
                : 'var(--text-secondary)',
            }}
          >
            <span
              className="font-bold mr-2"
              style={{
                color: isSelected ? 'inherit' : 'var(--accent-green)',
              }}
            >
              {letter}.
            </span>
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
