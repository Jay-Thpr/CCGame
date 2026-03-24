'use client'

import { useEffect, useState, useCallback } from 'react'
import type { GameState } from '@/lib/types'
import {
  loadGameState,
  initializeGameState,
  saveGameState,
  unlockNextWorld,
  checkAndAwardBadges,
} from '@/lib/game-state'
import { getLevelFromXP } from '@/lib/xp'
import { applyTheme, getThemeById, THEMES } from '@/lib/themes'
import { getChallengesByWorld } from '@/lib/challenges'

export function useGameState() {
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [newlyUnlockedTheme, setNewlyUnlockedTheme] = useState<string | null>(null)

  // Initialize game state on mount
  useEffect(() => {
    const initState = async () => {
      try {
        let state = loadGameState()

        if (!state) {
          state = initializeGameState()
          saveGameState(state)
        }

        setGameState(state)

        // Apply the active theme
        const theme = getThemeById(state.player.activeTheme)
        applyTheme(theme)
      } catch (error) {
        console.error('Failed to initialize game state:', error)
        setGameState(null)
      } finally {
        setIsLoading(false)
      }
    }

    initState()
  }, [])

  const updateGameState = useCallback(
    (updater: (state: GameState) => GameState) => {
      setGameState((prevState) => {
        if (!prevState) return prevState

        const newState = updater(prevState)
        saveGameState(newState)
        return newState
      })
    },
    []
  )

  const completeChallenge = useCallback(
    (
      challengeId: string,
      worldId: string,
      result: {
        xp: number
        oneShot: boolean
        speedBonus: boolean
        tokenEfficiencyRating: 1 | 2 | 3
        attempts: number
        hintViewed: boolean
      }
    ) => {
      updateGameState((state) => {
        let newState = { ...state }

        // Ensure world and challenge exist in state
        if (!newState.worlds[worldId]) {
          newState.worlds[worldId] = {
            status: 'active',
            challenges: {},
          }
        }

        if (!newState.worlds[worldId].challenges[challengeId]) {
          newState.worlds[worldId].challenges[challengeId] = {
            status: 'unseen',
            attempts: 0,
            hintViewed: false,
            bestScore: null,
            completedAt: null,
          }
        }

        const challengeResult =
          newState.worlds[worldId].challenges[challengeId]

        // Update challenge result
        challengeResult.status = 'complete'
        challengeResult.completedAt = Date.now()
        challengeResult.attempts = result.attempts
        challengeResult.hintViewed = result.hintViewed
        challengeResult.bestScore = {
          xp: result.xp,
          oneShot: result.oneShot,
          speedBonus: result.speedBonus,
          tokenEfficiencyRating: result.tokenEfficiencyRating,
        }

        // Add XP to player
        newState.player.totalXP += result.xp

        // Recalculate level
        const prevLevel = newState.player.level
        newState.player.level = getLevelFromXP(newState.player.totalXP)

        // Check if a new theme was unlocked
        if (newState.player.level > prevLevel) {
          const unlockedTheme = THEMES.find(
            (t) =>
              t.unlockLevel === newState.player.level &&
              !newState.player.unlockedThemes.includes(t.id)
          )
          if (unlockedTheme) {
            newState.player.unlockedThemes = [
              ...newState.player.unlockedThemes,
              unlockedTheme.id,
            ]
            setNewlyUnlockedTheme(unlockedTheme.name)
          }
        }

        // Update streak
        if (result.oneShot) {
          newState.player.streakCount += 1
        } else {
          newState.player.streakCount = 0
        }

        // Update streak multiplier
        if (newState.player.streakCount >= 5) {
          newState.player.currentStreakMultiplier = 2
        } else if (newState.player.streakCount >= 3) {
          newState.player.currentStreakMultiplier = 1.5
        } else {
          newState.player.currentStreakMultiplier = 1
        }

        // Check if world is complete (all challenges complete)
        const worldChallenges = getChallengesByWorld(worldId)
        const allChallengesComplete = worldChallenges.every((challenge) => {
          const cr = newState.worlds[worldId].challenges[challenge.id]
          return cr?.status === 'complete'
        })

        if (allChallengesComplete) {
          newState.worlds[worldId].status = 'complete'
          newState = unlockNextWorld(newState, worldId)
        }

        // Check and award badges
        newState.player.badges = checkAndAwardBadges(
          newState,
          challengeId,
          challengeResult
        )

        return newState
      })
    },
    [updateGameState]
  )

  const resetGameState = useCallback(() => {
    const newState = initializeGameState()
    setGameState(newState)
    saveGameState(newState)

    const theme = getThemeById(newState.player.activeTheme)
    applyTheme(theme)
  }, [])

  const setActiveTheme = useCallback(
    (themeId: string) => {
      updateGameState((state) => {
        const newState = { ...state }
        newState.player.activeTheme = themeId
        return newState
      })

      const theme = getThemeById(themeId)
      applyTheme(theme)
    },
    [updateGameState]
  )

  return {
    gameState,
    isLoading,
    updateGameState,
    completeChallenge,
    resetGameState,
    setActiveTheme,
    newlyUnlockedTheme,
    dismissThemeUnlock: () => setNewlyUnlockedTheme(null),
  }
}
