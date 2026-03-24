import { type Challenge } from '../types';

const world1Challenges: Challenge[] = [
  {
    id: 'w1-c1',
    worldId: 'world-1',
    title: 'Launch Claude Code',
    type: 'terminal-command',
    phase: 'v1',
    scenario: {
      description: 'You have just installed Claude Code on your system. Time to initialize it in your project directory.',
      context: 'You are in ~/projects/my-app. Your project has a src/ folder, package.json, and a README. You need to start Claude Code to begin working.',
      hint: 'Just type the command to launch Claude Code in your terminal and press Enter. The command is very simple.'
    },
    input: {
      type: 'text',
      placeholder: 'Enter the command to launch Claude Code...'
    },
    evaluation: {
      keywords: ['claude'],
      antiKeywords: ['sudo', 'npm', 'install', 'npm start'],
      optimalKeywords: ['claude'],
      caseSensitive: false
    },
    feedback: {
      success: 'Excellent! Claude Code is now running. You are ready to start working with your project.',
      partial: 'You typed something related to Claude Code, but the command might not be quite right. Try just typing "claude".',
      failure: 'That does not look like the Claude Code launch command. Try typing "claude" and pressing Enter.',
      explanation: 'Claude Code is launched with the simple command "claude". It does not require npm, sudo, or any complex setup. This command initializes Claude Code in your current directory and connects it to your project.'
    },
    replay: {
      badExample: {
        prompt: 'How do I start Claude Code?',
        simulatedResponse: 'User searches documentation for 5 minutes. Reads about npm integration. Tries "npm start claude". Terminal shows "unknown command". Tries "sudo npm install -g claude". Process hangs. Hits Ctrl+C.',
        tokensUsed: 18500,
        roundsNeeded: 4
      },
      goodExample: {
        prompt: 'What command launches Claude Code?',
        simulatedResponse: 'Type "claude" in your terminal.\n$ claude\nClaude Code initialized in current directory.\nReady to accept prompts.',
        tokensUsed: 2100,
        roundsNeeded: 1
      },
      insight: 'Simplicity is the best guide: the most obvious command is usually correct.'
    },
    rewards: {
      baseXP: 80,
      oneShotBonus: 40,
      speedBonusXP: 20,
      speedThresholdSeconds: 15,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w1-c2',
    worldId: 'world-1',
    title: 'Permission Mode Selection',
    type: 'decision',
    phase: 'v1',
    scenario: {
      description: 'You need Claude to fix a single-line typo in your code. Choose the right permission mode for this task.',
      context: 'The typo is in src/utils/format.ts. It is a simple variable name fix that should take Claude 10 seconds. You want to avoid confirmation dialogs.',
      hint: 'Consider: How many times do you want Claude to ask for permission on a trivial fix?'
    },
    input: {
      type: 'select',
      options: [
        { id: 'ask-every-time', label: 'Ask every time - Claude prompts me before each action' },
        { id: 'normal-mode', label: 'Normal mode - Claude makes edits but shows me what changed', correct: true },
        { id: 'yolo-mode', label: 'Yolo mode - Claude does whatever it wants without confirmation' }
      ]
    },
    evaluation: {
      keywords: ['normal', 'mode'],
      antiKeywords: ['ask every time', 'yolo'],
      optimalKeywords: ['normal'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! Normal mode is the right choice. Claude edits efficiently while keeping you in the loop.',
      partial: 'You are thinking about permissions, but this is not quite the best mode for a quick fix.',
      failure: 'That mode would either interrupt you constantly or give Claude too much autonomy. Normal mode balances speed and safety.',
      explanation: 'Normal mode is the default and best choice for most work. It lets Claude make edits without asking permission for every single action, but you can always review the results. "Ask every time" is too slow for simple fixes. "Yolo mode" removes all safeguards and should only be used with extreme caution.'
    },
    replay: {
      badExample: {
        prompt: 'Fix the typo in format.ts and ask me before each step.',
        simulatedResponse: 'Claude: "I found the typo on line 7. Should I fix it? [Y/N]"\nUser answers yes.\nClaude: "I am now replacing the variable name. Continue? [Y/N]"\nUser answers yes 5 times for a 1-line fix.',
        tokensUsed: 5200,
        roundsNeeded: 5
      },
      goodExample: {
        prompt: 'Fix the typo in format.ts where "formatt" should be "format".',
        simulatedResponse: 'Done. Changed 1 instance of "formatt" to "format" on line 7 of src/utils/format.ts.',
        tokensUsed: 2400,
        roundsNeeded: 1
      },
      insight: 'Matching the permission mode to the task scope prevents unnecessary friction.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 20,
      tokenEfficiencyBonus: 30,
      tokenBudget: 100
    }
  },
  {
    id: 'w1-c3',
    worldId: 'world-1',
    title: '@mention Files',
    type: 'prompt-builder',
    phase: 'v1',
    scenario: {
      description: 'There is a bug in your login component. The component file references a hook that might be broken. Write a prompt using @mentions to point Claude at the exact files.',
      context: 'Your project has src/components/Login.tsx (the component with the bug) and src/hooks/useAuth.ts (the hook it calls). The error happens when useAuth returns undefined unexpectedly.',
      hint: 'Use @filename to point Claude at specific files instead of describing the entire codebase. This saves time and tokens.'
    },
    input: {
      type: 'text',
      placeholder: 'Write your prompt here, using @filename to reference files...'
    },
    evaluation: {
      keywords: ['@', 'login', 'auth'],
      antiKeywords: ['read the entire', 'look at all', 'scan the codebase', 'every file'],
      optimalKeywords: ['@src/components/login', '@src/hooks/useauth'],
      caseSensitive: false
    },
    feedback: {
      success: 'Excellent! You used @mentions to point Claude at exactly the right files. This is efficient context management.',
      partial: 'You mentioned files, but try using the @ symbol more explicitly. The @ symbol tells Claude to read specific files.',
      failure: 'Your prompt does not guide Claude to the specific files. Use @ followed by the file path to reference them directly.',
      explanation: '@mentions are a powerful tool in Claude Code. Instead of saying "look at my login code", you say "@src/components/Login.tsx". Claude then reads that exact file. This is much faster than Claude reading your entire codebase. It saves tokens and gets you answers quicker.'
    },
    replay: {
      badExample: {
        prompt: 'There is a bug in my login code somewhere. Look at my codebase and find the problem.',
        simulatedResponse: 'Claude reads src/components/Login.tsx (500 tokens), reads src/hooks/useAuth.ts (450 tokens), reads src/services/api.ts (600 tokens), reads src/utils/auth.ts (700 tokens), reads README and CLAUDE.md (400 tokens), reads 12 other potentially relevant files... Total: 18,000 tokens for context gathering alone.',
        tokensUsed: 18000,
        roundsNeeded: 3
      },
      goodExample: {
        prompt: 'The login is broken when useAuth returns undefined. Check @src/components/Login.tsx and @src/hooks/useAuth.ts for the issue.',
        simulatedResponse: 'Claude reads the two specified files (950 tokens total). Immediately finds that useAuth.ts is missing null-check in the hook return. Suggests fix.',
        tokensUsed: 3100,
        roundsNeeded: 1
      },
      insight: 'Precision in file references prevents context waste and gets answers five times faster.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 30,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w1-c4',
    worldId: 'world-1',
    title: 'CLAUDE.md Audit',
    type: 'spot-the-bug',
    phase: 'v1',
    scenario: {
      description: 'You have a CLAUDE.md file in your project. What critical information is missing that Claude needs to verify its own work?',
      context: 'Your CLAUDE.md contains:\n# My App\n## Project Description\nA TypeScript React web application for user management.\n\n## Coding Conventions\n- Use TypeScript with strict mode enabled\n- Follow ESLint rules defined in .eslintrc\n- Components stored in /src/components\n- Hooks stored in /src/hooks\n- Use named exports for components\n\n## Dependencies\nReact 18, TypeScript 5.0, ESLint, Prettier\n\nThat is all that is in the CLAUDE.md file.',
      hint: 'What commands does Claude need to run to test and verify that its edits actually work?'
    },
    input: {
      type: 'text',
      placeholder: 'What critical information is missing from this CLAUDE.md?'
    },
    evaluation: {
      keywords: ['build', 'test', 'command', 'npm run', 'verify'],
      antiKeywords: [],
      optimalKeywords: ['build', 'test', 'lint', 'npm run build', 'npm run test', 'npm run lint'],
      caseSensitive: false
    },
    feedback: {
      success: 'Exactly right! Build, test, and lint commands are critical. Claude needs these commands to verify that its edits actually work.',
      partial: 'You are on the right track. Think about what Claude needs to run after it makes changes to verify everything still works.',
      failure: 'Consider: After Claude makes code changes, how does it know if the code is correct? What commands would it run?',
      explanation: 'A CLAUDE.md must include build, test, and lint commands. Without these, Claude cannot verify its own work. It can write code, but it cannot check if the code compiles, passes tests, or follows style rules. This leads to errors that are discovered only when you try to use the code. Include sections like "npm run build", "npm run test", and "npm run lint" in your CLAUDE.md.'
    },
    replay: {
      badExample: {
        prompt: 'Add a new feature to the user component.',
        simulatedResponse: 'Claude writes the feature and says "Done! I have added the new state management.".\nYou run "npm run build" and it fails. The code does not compile.\nYou tell Claude: "It does not compile."\nClaude: "Ah, I see the issue. Let me fix it."\nRound 2, Round 3, Round 4 of debugging compilation errors that Claude could have caught.',
        tokensUsed: 12500,
        roundsNeeded: 4
      },
      goodExample: {
        prompt: 'Add a new feature to the user component.',
        simulatedResponse: 'Claude writes the feature. Then Claude runs "npm run lint" (no errors), "npm run build" (compiles successfully), and "npm run test" (all tests pass). Claude says "Feature complete. Code compiles, passes linting and tests."',
        tokensUsed: 4200,
        roundsNeeded: 1
      },
      insight: 'Commands in CLAUDE.md act as guardrails that catch Claude mistakes before they reach you.'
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
    id: 'w1-c5',
    worldId: 'world-1',
    title: 'First Session Setup Order',
    type: 'sequence',
    phase: 'v1',
    scenario: {
      description: 'You are starting a new Claude Code session with a fresh project. Put these setup steps in the correct order.',
      context: 'You have just installed Claude Code in a new project directory. You have all these tasks to do, but what order makes the most sense?'
    },
    input: {
      type: 'sequence',
      items: [
        'Initialize Claude Code by typing "claude" in your terminal',
        'Write a CLAUDE.md file with your project structure, commands, and conventions',
        'Configure your permission mode based on how much autonomy you want to give Claude',
        'Write your first prompt to Claude explaining what you want to build'
      ]
    },
    evaluation: {
      keywords: ['initialize', 'claude.md', 'permission', 'prompt'],
      antiKeywords: [],
      optimalKeywords: ['initialize', 'claude.md', 'permission', 'prompt'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! You have the setup sequence exactly right. This order gives Claude all the context it needs from the start.',
      partial: 'You are close, but one or two steps are out of order. Think about what Claude needs to know before you ask it to work.',
      failure: 'This order would leave Claude without proper context when you ask it to work. Rethink what should come first.',
      explanation: 'The correct order is: (1) Initialize Claude Code, (2) Write CLAUDE.md, (3) Set permission mode, (4) Write your first prompt. If you skip to step 4 without steps 2 and 3, Claude does not know your project structure or how you want it to behave. If you do not set your permission mode, Claude uses defaults that might not match your preferences. Starting with the right setup prevents confusion later.'
    },
    replay: {
      badExample: {
        prompt: 'Jump straight to asking Claude to build a feature without setting up CLAUDE.md or permissions first.',
        simulatedResponse: 'Claude: "I am not sure what the project structure is. Should I put API calls in /src/services or /src/api? Should I use TypeScript or JavaScript? Do you want me to run tests after each change?" Multiple clarification rounds ensue.',
        tokensUsed: 9800,
        roundsNeeded: 5
      },
      goodExample: {
        prompt: 'Follow setup in order: Initialize > Write CLAUDE.md with structure and conventions > Set normal mode > Ask Claude to build feature.',
        simulatedResponse: 'Claude reads CLAUDE.md on first turn. Knows exactly where to put files, what language to use, how to verify changes. Builds feature correctly in one round.',
        tokensUsed: 4500,
        roundsNeeded: 1
      },
      insight: 'Setup order determines whether Claude is effective immediately or stumbles through context gaps.'
    },
    rewards: {
      baseXP: 90,
      oneShotBonus: 45,
      speedBonusXP: 20,
      speedThresholdSeconds: 20,
      tokenEfficiencyBonus: 30,
      tokenBudget: 100
    }
  }
];

export { world1Challenges };
