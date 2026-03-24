import { type Challenge } from '../types';

const world3Challenges: Challenge[] = [
  {
    id: 'w3-c1',
    worldId: 'world-3',
    title: 'Context Crisis Response',
    type: 'decision',
    phase: 'v1',
    scenario: {
      description: 'You are 80% through your context window on a long debugging session. A teammate asks you to add a new feature to the same project. What do you do?',
      context: 'You have been debugging a complex payment flow for the last 1.5 hours. Claude has deep context about the payment system, which is critical for your current work. You have about 4000 tokens left. Your teammate needs a separate feature (user notifications) built urgently.'
    },
    input: {
      type: 'select',
      options: [
        { id: 'keep-going', label: 'Keep going in this session with the payment context' },
        { id: 'compact-current', label: 'Use /compact to summarize, then add the notification work' },
        { id: 'clear', label: 'Use /clear and start completely fresh' },
        { id: 'new-session', label: 'Start a new Claude Code session for the notification feature', correct: true }
      ]
    },
    evaluation: {
      keywords: ['new', 'session'],
      antiKeywords: ['keep going', 'compact', 'clear'],
      optimalKeywords: ['new session', 'separate'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! A new session is the right choice. Different tasks need separate context. This prevents confusion and maintains focus.',
      partial: 'You are thinking about context boundaries, but this is not the optimal choice for a completely different task.',
      failure: 'Mixing two different features in one session risks losing context for both. Each task deserves its own session.',
      explanation: 'A new session is correct because: Payment debugging and user notifications are separate features with different context requirements. Your session is at 80%—not enough room for both tasks. Compacting loses payment details you need for your current work. A new session gives the notification feature full context to work efficiently, and you can return to your payment session afterward without losing progress. One context window per task.'
    },
    replay: {
      badExample: {
        prompt: 'Now also build the notification feature in the same session.',
        simulatedResponse: 'Claude tries to hold both payment context and notification context. Confuses payment logic with notification logic. Makes mistakes in both areas. Developer has to clarify: "No, that rule applies only to payments, not notifications." Multiple rounds of context correction.',
        tokensUsed: 8200,
        roundsNeeded: 4
      },
      goodExample: {
        prompt: 'Continue payment debugging in this session. Open a new session: "Build the notification feature."',
        simulatedResponse: 'Session 1: Focused payment debugging with full context intact. Session 2: Fresh context for notifications, Claude understands requirements immediately.',
        tokensUsed: 4200,
        roundsNeeded: 1
      },
      insight: 'Task boundaries protect context integrity; crossing them wastes tokens and introduces errors.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 15,
      tokenEfficiencyBonus: 30,
      tokenBudget: 100
    }
  },
  {
    id: 'w3-c2',
    worldId: 'world-3',
    title: 'Compact with Strategic Focus',
    type: 'terminal-command',
    phase: 'v1',
    scenario: {
      description: 'You have been refactoring the payment module for 90 minutes. Context is at 75%. You want to continue working on payments but need to compact. Write the /compact command with a focus instruction.',
      context: 'You have made significant progress refactoring: moved payment logic to a new service, added error handling, started implementing retry logic. You need to continue this work but reclaim context. Context window is 75% full.'
    },
    input: {
      type: 'text',
      placeholder: 'Write the /compact command with a focus argument...'
    },
    evaluation: {
      keywords: ['/compact', 'payment', 'focus'],
      antiKeywords: ['/clear', 'start over', 'new session'],
      optimalKeywords: ['/compact', 'focus', 'payment', 'refactor'],
      caseSensitive: false
    },
    feedback: {
      success: 'Excellent! You used /compact with a focus directive. This preserves your payment context while reclaiming tokens.',
      partial: 'You used /compact, but the focus instruction could be more specific. Tell Claude exactly what to preserve.',
      failure: 'That does not look like the /compact command. Use /compact with a focus argument to tell Claude what to emphasize when summarizing.',
      explanation: '/compact with focus tells Claude: "Summarize our session but prioritize information about X." For example: "/compact focus on payment module refactoring progress and remaining tasks". This preserves the context you need while discarding tangents. Without focus, /compact summarizes everything equally and you lose important details. With focus, Claude keeps what matters for your current work.'
    },
    replay: {
      badExample: {
        prompt: 'I need to continue but context is high. Just compact everything.',
        simulatedResponse: 'Claude runs /compact without focus. Summarizes payment refactoring equally with all the other context (error messages, tangents, dead ends). Result: Summary loses specific details about the retry logic being implemented. Claude continues and has to ask: "Wait, did we complete the retry logic implementation?" Round 2: Developer re-explains.',
        tokensUsed: 5800,
        roundsNeeded: 2
      },
      goodExample: {
        prompt: 'Compact focusing on payment module refactoring progress.',
        simulatedResponse: '/compact focus on payment service refactoring: completed service extraction, added error handling, implementing retry logic. Ready to continue with next phase.\nResult: Precise summary. Claude continues refactoring without missing details.',
        tokensUsed: 3200,
        roundsNeeded: 1
      },
      insight: 'Focused compaction preserves critical details while reclaiming 50% of context for continued work.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 25,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w3-c3',
    worldId: 'world-3',
    title: 'Session Triage',
    type: 'decision',
    phase: 'v1',
    scenario: {
      description: 'Three different scenarios. For this one: You just finished implementing a feature. Now you need to do a code review of changes someone else made. What should you do?',
      context: 'Feature implementation took 45 minutes and used 30% context. Code review is for completely different code written by a teammate. These are separate tasks.'
    },
    input: {
      type: 'select',
      options: [
        { id: 'continue-same', label: 'Continue in the current session, just shift focus to the code review' },
        { id: 'compact-shift', label: '/compact and then start the code review in the same session' },
        { id: 'new-session-review', label: 'Start a new session dedicated to code review', correct: true },
        { id: 'clear-start', label: '/clear to remove all feature context and start fresh for review' }
      ]
    },
    evaluation: {
      keywords: ['new', 'session', 'review'],
      antiKeywords: ['continue', 'compact', 'clear'],
      optimalKeywords: ['new session'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! A new session for code review keeps contexts separate. Review requires focused attention on different code.',
      partial: 'You are considering context boundaries, but a different choice would be more efficient.',
      failure: 'Code review deserves its own session. Mixing feature context with review context makes both tasks harder.',
      explanation: 'Start a new session for code review because: Code review requires careful attention to different code and different issues. Feature context is irrelevant to reviewing someone else is changes. A fresh session eliminates mental context switching. You can return to the feature session later if needed. Code review is a distinct task—give it distinct context.'
    },
    replay: {
      badExample: {
        prompt: 'Now review my teammates PR in the same session.',
        simulatedResponse: 'Claude still has feature implementation context loaded. When reviewing authentication code in PR, Claude suggests: "Add this to the payment service we just built." That is incorrect—PR is for auth, not payments. Claude is confused by mixed context.',
        tokensUsed: 6500,
        roundsNeeded: 3
      },
      goodExample: {
        prompt: 'Feature done. Opening new session: Review teammates PR.',
        simulatedResponse: 'New session loads PR cleanly. Claude focuses on PR code without feature context. Gives clear, focused review.',
        tokensUsed: 3200,
        roundsNeeded: 1
      },
      insight: 'Task-specific sessions prevent context confusion and produce better results.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 15,
      tokenEfficiencyBonus: 30,
      tokenBudget: 100
    }
  },
  {
    id: 'w3-c4',
    worldId: 'world-3',
    title: 'The Clear Trap',
    type: 'spot-the-bug',
    phase: 'v1',
    scenario: {
      description: 'A developer was debugging a complex authentication middleware bug. Context hit 70%. They ran /clear. What went wrong?',
      context: 'The developer had been working for 75 minutes. Claude had traced through the auth flow, identified a race condition, had written test cases to verify the fix, and was about to implement the solution. Context window was 70% full. Developer panicked and ran /clear. All that work and context was deleted.'
    },
    input: {
      type: 'text',
      placeholder: 'What was the mistake? What should the developer have done instead?'
    },
    evaluation: {
      keywords: ['/compact', 'should have', 'preserve', 'context'],
      antiKeywords: [],
      optimalKeywords: ['/compact', 'preserve', 'continue', 'focus'],
      caseSensitive: false
    },
    feedback: {
      success: 'Exactly right! /compact would have preserved 75 minutes of debugging work. /clear deleted everything.',
      partial: 'You identified the issue, but what specific command should have been used instead?',
      failure: 'Think about what command preserves context instead of deleting it. There is a middle ground between continuing and clearing.',
      explanation: '/clear removes everything. /compact with focus preserves critical information while reclaiming tokens. At 70% context with progress made, /compact focus on auth middleware race condition analysis and test cases would have saved all the work. Then debugging could continue efficiently. /clear should only be used when context is truly corrupted or you are abandoning the entire task. At 70%, you still have 30% to work with, and /compact can reclaim more.'
    },
    replay: {
      badExample: {
        prompt: 'Context is high. Run /clear.',
        simulatedResponse: 'Deleted: 75 minutes of debugging work. Deleted: Race condition analysis. Deleted: Test cases written. Deleted: 70% of implementation progress. Developer starts completely over on the same bug.',
        tokensUsed: 0,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Context is at 70%. Compact focusing on auth race condition investigation.',
        simulatedResponse: '/compact focus on race condition: identified in session login flow, test case confirms issue, fix strategy documented. Ready to implement. Preserves 75 minutes of work. Context reclaimed. Continue debugging.',
        tokensUsed: 3200,
        roundsNeeded: 1
      },
      insight: '/clear is a last resort; /compact is the tool for context overflow with ongoing work.'
    },
    rewards: {
      baseXP: 110,
      oneShotBonus: 55,
      speedBonusXP: 20,
      speedThresholdSeconds: 30,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w3-c5',
    worldId: 'world-3',
    title: 'Minimal Context Carryover',
    type: 'token-optimizer',
    phase: 'v1',
    scenario: {
      description: 'Your session is at 78% context. You need to continue working on the database migration. Write a minimal carry-forward prompt that preserves only what Claude absolutely needs to continue.',
      context: 'You have been working on migrating the users table. Status: added email column, added created_at timestamp, still need to add index on email and foreign key to organizations table. Migration file is at /prisma/migrations/20250323_add_user_fields.sql'
    },
    input: {
      type: 'text',
      placeholder: 'Write a minimal prompt that tells Claude just enough to continue the migration.'
    },
    evaluation: {
      keywords: ['migration', 'database', 'status', 'remaining'],
      antiKeywords: ['everything', 'all the context', 'entire session', 'full history'],
      optimalKeywords: ['migration', 'schema', 'status', 'remaining', 'email', 'index', 'foreign key'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! You gave Claude exactly what it needs: status, completed work, remaining tasks. No waste.',
      partial: 'You captured the right information, but you could trim it further. What is the absolute minimum?',
      failure: 'Your prompt still contains unnecessary context. Focus only on: what is done, what remains, how to verify.',
      explanation: 'Minimal carryover works like this: (1) State current status in one sentence, (2) List completed items, (3) List remaining items. Example: "Database migration: added email column and timestamps (done). Remaining: add email index and org foreign key. File: /prisma/migrations/20250323_add_user_fields.sql". That is 25 tokens. Saying "Remember everything about the migration we have been working on for 2 hours" costs 500+ tokens because Claude includes all the tangents, dead ends, and discussion. Precision saves tokens.'
    },
    replay: {
      badExample: {
        prompt: 'Remember everything we discussed and continue the migration.',
        simulatedResponse: 'Claude tries to reconstruct entire session: all the migration planning, all the schema discussions, all the rejected approaches, all the questions about org structure... Loads 8000 tokens of session history to get to the 25-token state update it actually needs.',
        tokensUsed: 8000,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Continue users table migration. Done: email column, created_at. Remaining: email index, org FK. File: migrations/20250323_add_user_fields.sql',
        simulatedResponse: 'Claude loads exactly what it needs (150 tokens). Continues migration immediately. Adds index and foreign key.',
        tokensUsed: 150,
        roundsNeeded: 1
      },
      insight: 'Precise status updates in prompts are 50x more efficient than asking Claude to remember sessions.'
    },
    rewards: {
      baseXP: 110,
      oneShotBonus: 55,
      speedBonusXP: 20,
      speedThresholdSeconds: 35,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  }
];

export { world3Challenges };
