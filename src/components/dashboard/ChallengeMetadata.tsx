'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ChallengeType } from '@/lib/types'

interface ChallengeMetadataProps {
  title: string
  type: ChallengeType
  description: string
  context: string
}

const typeLabels: Record<ChallengeType, string> = {
  'terminal-command': 'Terminal',
  'prompt-builder': 'Prompt Building',
  decision: 'Decision',
  'spot-the-bug': 'Spot the Bug',
  sequence: 'Sequence',
  'token-optimizer': 'Token Optimizer',
}

const typeVariants: Record<ChallengeType, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  'terminal-command': 'default',
  'prompt-builder': 'default',
  decision: 'secondary',
  'spot-the-bug': 'destructive',
  sequence: 'secondary',
  'token-optimizer': 'secondary',
}

export function ChallengeMetadata({
  title,
  type,
  description,
  context,
}: ChallengeMetadataProps) {
  return (
    <div className="space-y-3">
      {/* Title */}
      <h2
        className={cn('text-2xl font-bold font-sans')}
        style={{ color: 'var(--text-primary)' }}
      >
        {title}
      </h2>

      {/* Type badge */}
      <div>
        <Badge variant={typeVariants[type]}>
          {typeLabels[type]}
        </Badge>
      </div>

      {/* Context/scenario */}
      <div className="space-y-1">
        <div
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color: 'var(--text-secondary)' }}
        >
          Context
        </div>
        <div
          className="text-sm font-mono"
          style={{ color: 'var(--text-muted)' }}
        >
          {context}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <div
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color: 'var(--text-secondary)' }}
        >
          Objective
        </div>
        <div
          className="text-sm leading-relaxed"
          style={{ color: 'var(--text-primary)' }}
        >
          {description}
        </div>
      </div>
    </div>
  )
}
