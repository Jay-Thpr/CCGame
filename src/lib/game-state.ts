import type { GameState, ChallengeResult } from './types'
import { getChallengesByWorld } from './challenges'

const STORAGE_KEY = 'claude-code-game-state'

const WORLD_ORDER = [
  'world-1',
  'world-2',
  'world-3',
  'world-4',
  'world-5',
  'world-6',
  'world-7',
]

const BADGE_CONDITIONS: Record<
  string,
  (_challengeId: string, result: ChallengeResult) => boolean
> = {
  'first-blood': (_challengeId, result) => result.attempts === 1 && result.status === 'complete',
  'one-shot': (_challengeId, result) => result.attempts === 1 && result.bestScore?.oneShot === true,
  'speed-demon': (_challengeId, result) => result.bestScore?.speedBonus === true,
  'token-miser': (_challengeId, result) => result.bestScore?.tokenEfficiencyRating === 3,
}

export function initializeGameState(): GameState {
  const now = Date.now()

  return {
    version: '1.0',
    createdAt: now,
    lastPlayedAt: now,
    player: {
      totalXP: 0,
      level: 1,
      streakCount: 0,
      currentStreakMultiplier: 1,
      unlockedThemes: ['default'],
      activeTheme: 'default',
      badges: [],
    },
    worlds: {
      'world-1': {
        status: 'active',
        challenges: {},
      },
      'world-2': {
        status: 'locked',
        challenges: {},
      },
      'world-3': {
        status: 'locked',
        challenges: {},
      },
      'world-4': {
        status: 'locked',
        challenges: {},
      },
      'world-5': {
        status: 'locked',
        challenges: {},
      },
      'world-6': {
        status: 'locked',
        challenges: {},
      },
      'world-7': {
        status: 'locked',
        challenges: {},
      },
    },
  }
}

export function loadGameState(): GameState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }

    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return null
    }

    const parsed = JSON.parse(stored) as GameState
    return parsed
  } catch (error) {
    console.error('Failed to load game state:', error)
    return null
  }
}

export function saveGameState(state: GameState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }

    const stateToSave = {
      ...state,
      lastPlayedAt: Date.now(),
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave))
  } catch (error) {
    console.error('Failed to save game state:', error)
  }
}

export function unlockNextWorld(
  state: GameState,
  completedWorldId: string
): GameState {
  const currentIndex = WORLD_ORDER.indexOf(completedWorldId)

  if (currentIndex === -1 || currentIndex === WORLD_ORDER.length - 1) {
    return state
  }

  const nextWorldId = WORLD_ORDER[currentIndex + 1]

  if (state.worlds[nextWorldId]) {
    state.worlds[nextWorldId].status = 'active'
  }

  return state
}

export function checkAndAwardBadges(
  state: GameState,
  challengeId: string,
  result: ChallengeResult
): string[] {
  const updatedBadges = [...state.player.badges]
  const badgeMap: Record<string, boolean> = {}

  for (const badge of updatedBadges) {
    badgeMap[badge] = true
  }

  // Check challenge-specific badges
  for (const [badgeId, condition] of Object.entries(BADGE_CONDITIONS)) {
    if (!badgeMap[badgeId] && condition(challengeId, result)) {
      updatedBadges.push(badgeId)
      badgeMap[badgeId] = true
    }
  }

  // Check streak badges
  if (!badgeMap['streak-3'] && state.player.streakCount >= 3) {
    updatedBadges.push('streak-3')
    badgeMap['streak-3'] = true
  }

  if (!badgeMap['streak-5'] && state.player.streakCount >= 5) {
    updatedBadges.push('streak-5')
    badgeMap['streak-5'] = true
  }

  // Check world-complete badge: any world has status === 'complete'
  if (!badgeMap['world-complete']) {
    const anyWorldComplete = Object.values(state.worlds).some(
      (w) => w.status === 'complete'
    )
    if (anyWorldComplete) {
      updatedBadges.push('world-complete')
      badgeMap['world-complete'] = true
    }
  }

  // Check full-send badge: all worlds have status === 'complete'
  if (!badgeMap['full-send']) {
    const allWorldsComplete = Object.values(state.worlds).every(
      (w) => w.status === 'complete'
    )
    if (allWorldsComplete) {
      updatedBadges.push('full-send')
      badgeMap['full-send'] = true
    }
  }

  // Check hooks-master badge: all world-6 challenges have bestScore.oneShot === true
  if (!badgeMap['hooks-master'] && state.worlds['world-6']) {
    const world6Challenges = getChallengesByWorld('world-6')
    if (world6Challenges.length > 0) {
      const allOneShot = world6Challenges.every((c) => {
        const cr = state.worlds['world-6'].challenges[c.id]
        return cr?.bestScore?.oneShot === true
      })
      if (allOneShot) {
        updatedBadges.push('hooks-master')
        badgeMap['hooks-master'] = true
      }
    }
  }

  // Check ghost badge: one-shot with no hint viewed
  if (!badgeMap['ghost'] && result.bestScore?.oneShot === true && result.hintViewed === false) {
    updatedBadges.push('ghost')
    badgeMap['ghost'] = true
  }

  return updatedBadges
}
