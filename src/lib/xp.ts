import type { Challenge } from './types'

const LEVEL_THRESHOLDS: Record<number, number> = {
  1: 0,
  2: 300,
  3: 800,
  4: 1500,
  5: 2500,
  6: 4000,
  7: 6000,
}

const MAX_LEVEL = 7

export function getLevelFromXP(xp: number): number {
  for (let level = MAX_LEVEL; level >= 1; level--) {
    if (xp >= LEVEL_THRESHOLDS[level]) {
      return level
    }
  }
  return 1
}

export function getLevelThreshold(level: number): number {
  if (level < 1 || level > MAX_LEVEL) {
    return LEVEL_THRESHOLDS[MAX_LEVEL]
  }
  return LEVEL_THRESHOLDS[level]
}

export function getXPToNextLevel(xp: number): number {
  const currentLevel = getLevelFromXP(xp)

  if (currentLevel >= MAX_LEVEL) {
    return 0
  }

  const nextLevelThreshold = LEVEL_THRESHOLDS[currentLevel + 1]
  const remaining = nextLevelThreshold - xp

  return Math.max(0, remaining)
}

export function getXPProgress(xp: number): number {
  const currentLevel = getLevelFromXP(xp)

  if (currentLevel >= MAX_LEVEL) {
    return 1
  }

  const currentThreshold = LEVEL_THRESHOLDS[currentLevel]
  const nextThreshold = LEVEL_THRESHOLDS[currentLevel + 1]

  if (nextThreshold === currentThreshold) {
    return 1
  }

  const progress = (xp - currentThreshold) / (nextThreshold - currentThreshold)
  return Math.max(0, Math.min(1, progress))
}

export function calculateReward(
  challenge: Challenge,
  result: {
    oneShot: boolean
    speedBonus: boolean
    tokenEfficiency: 1 | 2 | 3
  },
  currentStreakMultiplier: number
): number {
  let xpEarned = challenge.rewards.baseXP

  if (result.oneShot) {
    xpEarned += challenge.rewards.oneShotBonus
  }

  if (result.speedBonus) {
    xpEarned += challenge.rewards.speedBonusXP
  }

  if (result.tokenEfficiency === 3) {
    xpEarned += challenge.rewards.tokenEfficiencyBonus
  }

  const totalXP = Math.round(xpEarned * currentStreakMultiplier)

  return totalXP
}
