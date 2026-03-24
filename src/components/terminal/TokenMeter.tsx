'use client'

import { cn } from '@/lib/utils'

interface TokenMeterProps {
  currentLength: number
  optimalLength: number
  hasAntiKeyword?: boolean
}

export function TokenMeter({ currentLength, optimalLength, hasAntiKeyword = false }: TokenMeterProps) {
  const percentage = Math.min(
    (currentLength / optimalLength) * 100,
    300
  )

  // Determine color based on efficiency
  let fillColor = 'var(--accent-green)'
  let textColor = 'var(--accent-green)'

  if (hasAntiKeyword || percentage > 200) {
    // Anti-keyword detected or over 200% - red
    fillColor = 'var(--accent-red)'
    textColor = 'var(--accent-red)'
  } else if (percentage > 100) {
    // 100-200% - amber
    fillColor = 'var(--accent-amber)'
    textColor = 'var(--accent-amber)'
  }

  const ratio = (currentLength / optimalLength).toFixed(2)

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-mono"
          style={{ color: 'var(--text-secondary)' }}
        >
          Token Efficiency
        </span>
        <span
          className="text-xs font-mono font-semibold"
          style={{ color: textColor }}
        >
          {ratio}x
        </span>
      </div>

      {/* Progress bar */}
      <div
        className={cn(
          'relative h-2 rounded-full overflow-hidden',
          'border'
        )}
        style={{
          background: 'var(--terminal-bg)',
          borderColor: 'var(--terminal-border)',
        }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.min(percentage, 100)}%`,
            background: fillColor,
          }}
        />
        {percentage > 100 && (
          <div
            className="absolute top-0 h-full opacity-30"
            style={{
              left: '100%',
              width: `${Math.min(percentage - 100, 100)}%`,
              background: fillColor,
            }}
          />
        )}
      </div>

      {percentage > 200 && (
        <div
          className="text-xs font-mono text-center"
          style={{ color: 'var(--accent-red)' }}
        >
          Over limit - consider optimizing
        </div>
      )}
    </div>
  )
}
