'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Trophy,
  Zap,
  Timer,
  Coins,
  Flame,
  Star,
  Globe,
  Ghost,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface BadgeNotificationProps {
  badgeId: string
  isVisible: boolean
  onDismiss?: () => void
}

const badgeConfig: Record<
  string,
  { name: string; icon: typeof Trophy; color: string }
> = {
  'first-blood': {
    name: 'First Blood',
    icon: Trophy,
    color: 'var(--accent-green)',
  },
  'one-shot': {
    name: 'One Shot',
    icon: Zap,
    color: 'var(--accent-green)',
  },
  'speed-demon': {
    name: 'Speed Demon',
    icon: Timer,
    color: 'var(--accent-green)',
  },
  'token-miser': {
    name: 'Token Miser',
    icon: Coins,
    color: 'var(--accent-green)',
  },
  'streak-3': {
    name: 'On Fire',
    icon: Flame,
    color: 'var(--amber)',
  },
  'streak-5': {
    name: 'Unstoppable',
    icon: Star,
    color: 'var(--amber)',
  },
  'world-complete': {
    name: 'World Complete',
    icon: Globe,
    color: 'var(--accent-green)',
  },
  ghost: {
    name: 'Ghost',
    icon: Ghost,
    color: 'var(--accent-green)',
  },
}

export function BadgeNotification({
  badgeId,
  isVisible,
  onDismiss,
}: BadgeNotificationProps) {
  const config = badgeConfig[badgeId] || {
    name: 'Badge Earned',
    icon: Trophy,
    color: 'var(--accent-green)',
  }
  const IconComponent = config.icon

  useEffect(() => {
    if (!isVisible) return

    const timer = setTimeout(() => {
      onDismiss?.()
    }, 3000)

    return () => clearTimeout(timer)
  }, [isVisible, onDismiss])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="fixed top-6 right-6 z-40"
        >
          <div
            className={cn(
              'rounded-lg border-2 p-4 flex items-center gap-4',
              'shadow-lg backdrop-blur-sm'
            )}
            style={{
              borderColor: config.color,
              background: 'var(--surface)',
            }}
          >
            <IconComponent
              size={24}
              style={{ color: config.color }}
              className="flex-shrink-0"
            />
            <div className="space-y-0.5">
              <div
                className="text-sm font-bold uppercase tracking-wider"
                style={{ color: config.color }}
              >
                Badge Earned
              </div>
              <div
                className="text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {config.name}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
