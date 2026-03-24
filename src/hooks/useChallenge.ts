'use client'

import { useState, useCallback, useEffect } from 'react'
import type { Challenge, EvaluationResult } from '@/lib/types'
import { getChallenge, getChallengesByWorld } from '@/lib/challenges'
import { evaluateSubmission } from '@/lib/evaluator'
import { calculateReward } from '@/lib/xp'

interface UseChallengeOptions {
  currentStreakMultiplier?: number
}

export function useChallenge(
  challengeId: string,
  options: UseChallengeOptions = {}
) {
  const { currentStreakMultiplier = 1 } = options

  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [currentInput, setCurrentInput] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([])
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [showReplay, setShowReplay] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [hintViewed, setHintViewed] = useState(false)
  const [earnedXP, setEarnedXP] = useState<number | null>(null)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  // Load challenge on mount
  useEffect(() => {
    const loadedChallenge = getChallenge(challengeId)
    if (loadedChallenge) {
      setChallenge(loadedChallenge)

      // Initialize input based on challenge type
      if (loadedChallenge.input.type === 'multiselect') {
        setSelectedOptions([])
      } else if (loadedChallenge.input.type === 'sequence') {
        setSequenceOrder([])
      } else {
        setCurrentInput('')
      }
    }
  }, [challengeId])

  const setInput = useCallback((value: string) => {
    setCurrentInput(value)
  }, [])

  const selectOption = useCallback(
    (optionId: string) => {
      if (!challenge) return

      if (challenge.input.type === 'select') {
        setCurrentInput(optionId)
      } else if (challenge.input.type === 'multiselect') {
        setSelectedOptions((prev) => {
          if (prev.includes(optionId)) {
            return prev.filter((id) => id !== optionId)
          } else {
            return [...prev, optionId]
          }
        })
      }
    },
    [challenge]
  )

  const reorderSequence = useCallback((newOrder: string[]) => {
    setSequenceOrder(newOrder)
  }, [])

  const submit = useCallback((elapsedSeconds: number = 0) => {
    if (!challenge) return

    // Prepare input based on challenge type
    let inputToEvaluate = ''

    if (challenge.input.type === 'select') {
      inputToEvaluate = currentInput
    } else if (challenge.input.type === 'multiselect') {
      inputToEvaluate = selectedOptions.sort().join(',')
    } else if (challenge.input.type === 'sequence') {
      inputToEvaluate = sequenceOrder.join(',')
    } else {
      inputToEvaluate = currentInput
    }

    // Evaluate submission
    const result = evaluateSubmission(inputToEvaluate, challenge)
    setEvaluationResult(result)
    setAttempts((prev) => prev + 1)

    // Determine speed bonus from elapsed time
    const speedBonus = elapsedSeconds > 0 && elapsedSeconds <= challenge.rewards.speedThresholdSeconds

    // Set feedback message
    if (result.status === 'success') {
      setFeedbackMessage(challenge.feedback.success)
      setIsComplete(true)
      setShowReplay(true)

      // Calculate reward
      const reward = calculateReward(
        challenge,
        {
          oneShot: attempts === 0,
          speedBonus,
          tokenEfficiency: result.tokenEfficiency,
        },
        currentStreakMultiplier
      )
      setEarnedXP(reward)
    } else if (result.status === 'partial') {
      setFeedbackMessage(challenge.feedback.partial)

      // Show hint after 2 failed attempts
      if (attempts + 1 >= 2) {
        setShowHint(true)
        setHintViewed(true)
      }

      // Show replay after 5 attempts
      if (attempts + 1 >= 5) {
        setShowReplay(true)
      }
    } else {
      setFeedbackMessage(challenge.feedback.failure)

      // Show hint after 2 failed attempts
      if (attempts + 1 >= 2) {
        setShowHint(true)
        setHintViewed(true)
      }

      // Show replay after 3 failed attempts
      if (attempts + 1 >= 3) {
        setShowReplay(true)
      }
    }
  }, [challenge, currentInput, selectedOptions, sequenceOrder, attempts, currentStreakMultiplier])

  const resetChallenge = useCallback(() => {
    setCurrentInput('')
    setSelectedOptions([])
    setSequenceOrder([])
    setEvaluationResult(null)
    setAttempts(0)
    setShowHint(false)
    setShowReplay(false)
    setIsComplete(false)
    setHintViewed(false)
    setEarnedXP(null)
    setFeedbackMessage(null)
  }, [])

  const nextChallenge = useCallback((): string | null => {
    if (!challenge) return null

    const worldChallenges = getChallengesByWorld(challenge.worldId)
    const currentIndex = worldChallenges.findIndex((c) => c.id === challenge.id)

    if (currentIndex === -1 || currentIndex === worldChallenges.length - 1) {
      return null
    }

    return worldChallenges[currentIndex + 1].id
  }, [challenge])

  return {
    challenge,
    currentInput,
    selectedOptions,
    sequenceOrder,
    evaluationResult,
    attempts,
    showHint,
    showReplay,
    isComplete,
    hintViewed,
    earnedXP,
    feedbackMessage,
    setInput,
    selectOption,
    reorderSequence,
    submit,
    resetChallenge,
    nextChallenge,
  }
}
