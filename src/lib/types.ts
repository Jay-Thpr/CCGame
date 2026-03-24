export type ChallengeType =
  | 'terminal-command'
  | 'prompt-builder'
  | 'decision'
  | 'spot-the-bug'
  | 'sequence'
  | 'token-optimizer'

export interface Option {
  id: string
  label: string
  correct?: boolean
}

export type ChallengeInput =
  | { type: 'text'; placeholder: string }
  | { type: 'select'; options: Option[] }
  | { type: 'multiselect'; options: Option[] }
  | { type: 'sequence'; items: string[] }

export interface Challenge {
  id: string
  worldId: string
  title: string
  type: ChallengeType
  phase: 'v1' | 'v2' | 'v3'
  scenario: {
    description: string
    context: string
    hint?: string
  }
  input: ChallengeInput
  evaluation: {
    keywords: string[]
    antiKeywords: string[]
    optimalKeywords: string[]
    caseSensitive: boolean
  }
  feedback: {
    success: string
    partial: string
    failure: string
    explanation: string
  }
  replay: {
    badExample: {
      prompt: string
      simulatedResponse: string
      tokensUsed: number
      roundsNeeded: number
    }
    goodExample: {
      prompt: string
      simulatedResponse: string
      tokensUsed: number
      roundsNeeded: number
    }
    insight: string
  }
  rewards: {
    baseXP: number
    oneShotBonus: number
    speedBonusXP: number
    speedThresholdSeconds: number
    tokenEfficiencyBonus: number
    tokenBudget: number
  }
}

export interface ChallengeResult {
  status: 'unseen' | 'attempted' | 'complete'
  attempts: number
  hintViewed: boolean
  bestScore: {
    xp: number
    oneShot: boolean
    speedBonus: boolean
    tokenEfficiencyRating: 1 | 2 | 3
  } | null
  completedAt: number | null
}

export interface WorldProgress {
  status: 'locked' | 'active' | 'complete'
  challenges: {
    [challengeId: string]: ChallengeResult
  }
}

export interface GameState {
  version: string
  createdAt: number
  lastPlayedAt: number
  player: {
    totalXP: number
    level: number
    streakCount: number
    currentStreakMultiplier: number
    unlockedThemes: string[]
    activeTheme: string
    badges: string[]
  }
  worlds: {
    [worldId: string]: WorldProgress
  }
}

export interface EvaluationResult {
  status: 'success' | 'partial' | 'failure'
  tokenEfficiency: 1 | 2 | 3
}

export interface WorldInfo {
  id: string
  name: string
  tagline: string
  phase: 'v1' | 'v2' | 'v3'
  description: string
}
