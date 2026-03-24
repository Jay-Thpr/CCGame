'use client'

import { Lightbulb } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InsightBarProps {
  insight: string
}

export function InsightBar({ insight }: InsightBarProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-4 rounded-lg p-4 border-l-4',
        'backdrop-blur-sm'
      )}
      style={{
        background: 'rgba(245, 158, 11, 0.08)',
        borderColor: 'var(--amber)',
      }}
    >
      <Lightbulb
        size={20}
        className="flex-shrink-0 mt-0.5"
        style={{ color: 'var(--amber)' }}
      />
      <div className="flex-1 space-y-1">
        <div
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--amber)' }}
        >
          Key Learning
        </div>
        <p
          className="text-sm leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {insight}
        </p>
      </div>
    </div>
  )
}
