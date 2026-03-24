'use client'

import { useEffect, useState } from 'react'
import { Award, X, Trophy, Zap, Timer, Coins, Flame, Star, Globe, Ghost } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BadgeNotificationProps {
  badgeId: string
  isVisible: boolean
  onDismiss?: () => void
}

const badgeConfig: Record<string, { name: string; icon: typeof Trophy; description?: string }> = {
  'first-blood': {
    name: 'First Blood',
    icon: Trophy,
    description: 'Completed your first challenge',
  },
  'one-shot': {
    name: 'One Shot',
    icon: Zap,
    description: 'Solved a challenge on the first attempt',
  },
  'speed-demon': {
    name: 'Speed Demon',
    icon: Timer,
    description: 'Completed a challenge under the speed threshold',
  },
  'token-miser': {
    name: 'Token Miser',
    icon: Coins,
    description: 'Achieved perfect token efficiency',
  },
  'streak-3': {
    name: 'On Fire',
    icon: Flame,
    description: '3-challenge win streak',
  },
  'streak-5': {
    name: 'Unstoppable',
    icon: Star,
    description: '5-challenge win streak',
  },
  'world-complete': {
    name: 'World Complete',
    icon: Globe,
    description: 'Finished an entire world',
  },
  ghost: {
    name: 'Ghost',
    icon: Ghost,
    description: 'Completed a challenge without hints',
  },
}

export function BadgeNotification({ badgeId, isVisible, onDismiss }: BadgeNotificationProps) {
  const [visible, setVisible] = useState(false)

  const config = badgeConfig[badgeId] ?? {
    name: 'Badge Earned',
    icon: Award,
    description: undefined,
  }
  const IconComponent = config.icon

  useEffect(() => {
    if (!isVisible) {
      setVisible(false)
      return
    }

    setVisible(true)
    const timer = setTimeout(() => {
      setVisible(false)
      onDismiss?.()
    }, 4000)

    return () => clearTimeout(timer)
  }, [isVisible, onDismiss])

  const handleDismiss = () => {
    setVisible(false)
    onDismiss?.()
  }

  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-50 transition-all duration-300',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
      )}
    >
      <div className="flex items-start gap-3 rounded-lg border border-accent/20 bg-surface/95 p-4 shadow-xl backdrop-blur-sm">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10">
          <IconComponent className="h-5 w-5 text-accent" />
        </div>
        <div className="flex-1 pr-2">
          <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-widest text-accent">
            Badge Earned
          </span>
          <span className="block font-medium text-foreground">{config.name}</span>
          {config.description && (
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {config.description}
            </span>
          )}
        </div>
        <button
          onClick={handleDismiss}
          className="rounded p-1 text-muted-foreground/60 transition-colors hover:bg-surface-elevated hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
