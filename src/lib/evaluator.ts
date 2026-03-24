import type { Challenge, EvaluationResult } from './types'

function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, ' ')
}

function containsAnyKeyword(text: string, keywords: string[]): boolean {
  if (keywords.length === 0) return true
  return keywords.some((keyword) => text.includes(normalizeText(keyword)))
}

function containsAllKeywords(text: string, keywords: string[]): boolean {
  if (keywords.length === 0) return true
  return keywords.every((keyword) => text.includes(normalizeText(keyword)))
}

function evaluateTextChallenge(
  input: string,
  challenge: Challenge
): EvaluationResult {
  const evaluation = challenge.evaluation
  const normalizedInput = normalizeText(input)

  // Check for required keywords
  const hasAllKeywords = containsAllKeywords(
    normalizedInput,
    evaluation.keywords
  )

  // Check for anti-keywords
  const hasAntiKeywords = containsAnyKeyword(
    normalizedInput,
    evaluation.antiKeywords
  )

  // Check for optimal keywords
  const hasAllOptimalKeywords = containsAllKeywords(
    normalizedInput,
    evaluation.optimalKeywords
  )

  // No required keywords present
  if (!hasAllKeywords) {
    return {
      status: 'failure',
      tokenEfficiency: 1,
    }
  }

  // Has anti-keywords
  if (hasAntiKeywords) {
    return {
      status: 'partial',
      tokenEfficiency: 2,
    }
  }

  // All required, no anti
  if (hasAllKeywords && !hasAntiKeywords) {
    const efficiency = hasAllOptimalKeywords ? 3 : 2
    return {
      status: 'success',
      tokenEfficiency: efficiency,
    }
  }

  return {
    status: 'failure',
    tokenEfficiency: 1,
  }
}

function evaluateSelectChallenge(
  input: string,
  challenge: Challenge
): EvaluationResult {
  const inputType = challenge.input.type

  if (inputType !== 'select') {
    return {
      status: 'failure',
      tokenEfficiency: 1,
    }
  }

  const options = challenge.input.options
  const selectedOption = options.find((opt) => opt.id === input)

  if (!selectedOption) {
    return {
      status: 'failure',
      tokenEfficiency: 1,
    }
  }

  const isCorrect = selectedOption.correct === true

  return {
    status: isCorrect ? 'success' : 'failure',
    tokenEfficiency: isCorrect ? 2 : 1,
  }
}

function evaluateMultiselectChallenge(
  input: string,
  challenge: Challenge
): EvaluationResult {
  const inputType = challenge.input.type

  if (inputType !== 'multiselect') {
    return {
      status: 'failure',
      tokenEfficiency: 1,
    }
  }

  const options = challenge.input.options
  const selectedIds = input.split(',').map((id) => id.trim())
  const correctIds = options
    .filter((opt) => opt.correct === true)
    .map((opt) => opt.id)

  const selectedSet = new Set(selectedIds)
  const correctSet = new Set(correctIds)

  const isExactMatch =
    selectedSet.size === correctSet.size &&
    Array.from(selectedSet).every((id) => correctSet.has(id))

  if (isExactMatch) {
    return {
      status: 'success',
      tokenEfficiency: 2,
    }
  }

  const hasAnyCorrect = Array.from(selectedSet).some((id) =>
    correctSet.has(id)
  )

  if (hasAnyCorrect) {
    return {
      status: 'partial',
      tokenEfficiency: 2,
    }
  }

  return {
    status: 'failure',
    tokenEfficiency: 1,
  }
}

function evaluateSequenceChallenge(
  input: string,
  challenge: Challenge
): EvaluationResult {
  const inputType = challenge.input.type

  if (inputType !== 'sequence') {
    return {
      status: 'failure',
      tokenEfficiency: 1,
    }
  }

  const expectedSequence = challenge.input.items
  const submittedSequence = input.split(',').map((item) => item.trim())

  const isExactMatch =
    submittedSequence.length === expectedSequence.length &&
    submittedSequence.every((item, idx) => item === expectedSequence[idx])

  if (isExactMatch) {
    return {
      status: 'success',
      tokenEfficiency: 2,
    }
  }

  return {
    status: 'failure',
    tokenEfficiency: 1,
  }
}

export function evaluateSubmission(
  input: string,
  challenge: Challenge
): EvaluationResult {
  const inputType = challenge.input.type

  switch (challenge.type) {
    case 'terminal-command':
    case 'prompt-builder':
    case 'spot-the-bug':
    case 'token-optimizer':
      return evaluateTextChallenge(input, challenge)

    case 'decision':
      return evaluateSelectChallenge(input, challenge)

    default:
      break
  }

  if (inputType === 'select') {
    return evaluateSelectChallenge(input, challenge)
  }

  if (inputType === 'multiselect') {
    return evaluateMultiselectChallenge(input, challenge)
  }

  if (inputType === 'sequence') {
    return evaluateSequenceChallenge(input, challenge)
  }

  return {
    status: 'failure',
    tokenEfficiency: 1,
  }
}
