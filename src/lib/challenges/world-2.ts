import { type Challenge } from '../types';

const world2Challenges: Challenge[] = [
  {
    id: 'w2-c1',
    worldId: 'world-2',
    title: 'Write a Production CLAUDE.md',
    type: 'prompt-builder',
    phase: 'v1',
    scenario: {
      description: 'You are starting a Next.js e-commerce project. Write the essential CLAUDE.md file that Claude will read on every interaction.',
      context: 'Your project stack: Next.js 14, Prisma ORM, Stripe integration, PostgreSQL database, TypeScript, TailwindCSS. You have npm scripts: build, dev, test, lint. Database migrations live in /prisma/migrations.',
      hint: 'Start with the commands Claude needs to verify its work, then add conventions. Be concise—every word costs tokens on every turn.'
    },
    input: {
      type: 'text',
      placeholder: 'Write your CLAUDE.md content. Focus on what Claude needs to know to work effectively.'
    },
    evaluation: {
      keywords: ['build', 'test', 'npm', 'convention', 'next', 'prisma'],
      antiKeywords: ['entire history', 'all about', 'everything', 'comprehensive guide', 'lengthy', 'wordy'],
      optimalKeywords: ['npm run build', 'npm run test', 'npm run lint', 'prisma', 'migration', 'convention', 'stripe'],
      caseSensitive: false
    },
    feedback: {
      success: 'Excellent CLAUDE.md! You have included build/test commands and key conventions without unnecessary fluff. This is what efficiency looks like.',
      partial: 'You included the right information, but the file might be longer than necessary. Try removing non-critical details that Claude does not need on every turn.',
      failure: 'Your CLAUDE.md is either too vague or too verbose. Include build/test commands (essential) and coding conventions (important), but skip deployment steps and project history.',
      explanation: 'A good CLAUDE.md for production is 1500-2500 tokens. It includes: (1) Build/test/lint commands at the top, (2) Key coding conventions, (3) Tech stack essentials, (4) Database considerations. Skip: deployment procedures (those belong in skills), full project history, API documentation, and extensive examples. Every token in CLAUDE.md is read on every turn, so conciseness directly impacts your session longevity.'
    },
    replay: {
      badExample: {
        prompt: 'Build the product search feature.',
        simulatedResponse: 'Session turn 1: Loads 8000-token CLAUDE.md with project history, deployment guide, full API reference, architecture diagrams, git workflow. Only 12000 tokens available for actual work. Claude can barely start.',
        tokensUsed: 8000,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Build the product search feature.',
        simulatedResponse: 'Session turn 1: Loads 1800-token CLAUDE.md with build commands, Prisma conventions, Stripe payment notes. 18000 tokens available for actual work. Claude completes feature with room to spare.',
        tokensUsed: 1800,
        roundsNeeded: 1
      },
      insight: 'A lean CLAUDE.md multiplies session effectiveness because the overhead is lower on every single turn.'
    },
    rewards: {
      baseXP: 120,
      oneShotBonus: 60,
      speedBonusXP: 20,
      speedThresholdSeconds: 45,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w2-c2',
    worldId: 'world-2',
    title: 'Trim the CLAUDE.md Fat',
    type: 'token-optimizer',
    phase: 'v1',
    scenario: {
      description: 'Your CLAUDE.md has grown to 6000 tokens. Cut it down to under 2000 without losing critical information. What can be moved elsewhere?',
      context: 'Your CLAUDE.md contains: (1) Build/test commands (200 tokens), (2) Coding conventions (400 tokens), (3) Full deployment procedure with AWS setup (2100 tokens), (4) Complete Stripe API documentation (1800 tokens), (5) Git workflow and branching strategy (700 tokens), (6) Project history and vision statement (800 tokens).'
    },
    input: {
      type: 'text',
      placeholder: 'Identify what should be removed or moved to a skill file. Explain your reasoning.'
    },
    evaluation: {
      keywords: ['skill', 'deployment', 'move', 'api', 'aws'],
      antiKeywords: ['keep everything', 'it is fine', 'all necessary', 'all critical'],
      optimalKeywords: ['skill', 'deployment', 'move', 'api doc', 'aws', 'stripe', 'separate file'],
      caseSensitive: false
    },
    feedback: {
      success: 'Exactly right! You identified the content that belongs in skills, not in CLAUDE.md. This is strategic context management.',
      partial: 'You found some good candidates, but there is more content that could be moved to skills. Think about what Claude needs every turn vs. what it only needs sometimes.',
      failure: 'You are not being aggressive enough in trimming. Consider: What is used daily vs. what is used weekly or monthly? Move the weekly content to skills.',
      explanation: 'Content that belongs in CLAUDE.md: Commands to build and test. Content that belongs in skills: Deployment procedures (used occasionally), API documentation (referenced only during feature work), git workflow (used for commits, not code work). A skill file is loaded only when you ask for it, not on every turn. This distinction saves thousands of tokens per session.'
    },
    replay: {
      badExample: {
        prompt: 'Add a new payment feature using Stripe.',
        simulatedResponse: 'Turn 1: Load 6000-token CLAUDE.md. Read 1800 tokens of Stripe API docs that are not immediately relevant. 12200 tokens left for actual work.\nTurn 2: Load CLAUDE.md again. Same waste.\nTurn 3, 4, 5: Repeat. Session ends after 5 turns due to token overhead.',
        tokensUsed: 6000,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Add a new payment feature using Stripe.',
        simulatedResponse: 'Turn 1: Load 1200-token CLAUDE.md. Load stripe-integration skill (900 tokens) since we are doing payment work. 17900 tokens for actual work.\nSession lasts 8 turns. Feature complete with room to spare.',
        tokensUsed: 2100,
        roundsNeeded: 1
      },
      insight: 'Smart content distribution across CLAUDE.md and skills extends session lifespan by 50%.'
    },
    rewards: {
      baseXP: 110,
      oneShotBonus: 55,
      speedBonusXP: 20,
      speedThresholdSeconds: 35,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w2-c3',
    worldId: 'world-2',
    title: 'Where Does This Content Live?',
    type: 'decision',
    phase: 'v1',
    scenario: {
      description: 'You have deployment instructions that you run once per week when deploying to production. Where should this content live?',
      context: 'The deployment procedure is 800 tokens and covers: Docker image build, pushing to ECR, updating Kubernetes manifests, running database migrations, verifying health checks. You use this procedure maybe once every 7 days.'
    },
    input: {
      type: 'select',
      options: [
        { id: 'claude-md', label: 'In CLAUDE.md so it is always available' },
        { id: 'skill-file', label: 'In a skill file so Claude loads it only when deploying', correct: true },
        { id: 'paste-every-time', label: 'Paste it in the prompt each time you deploy' },
        { id: 'code-comment', label: 'As comments in your deploy script' }
      ]
    },
    evaluation: {
      keywords: ['skill'],
      antiKeywords: ['claude.md', 'paste', 'comment'],
      optimalKeywords: ['skill', 'load', 'demand', 'occasional'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect! Skill files are exactly for this. Content used occasionally belongs in skills, not loaded on every turn.',
      partial: 'You are thinking about content organization, but this is not the most efficient storage location.',
      failure: 'Storing occasional-use content in CLAUDE.md wastes tokens. Every turn loads it even though you only deploy weekly.',
      explanation: 'A skill file is perfect for deployment instructions. Skills are loaded only when you ask Claude to use them, not on every turn. This means: 800 tokens loaded 1 time per week vs. 800 tokens loaded 35+ times per week if it were in CLAUDE.md. Over a month, that is a difference of 26,000 tokens. Store frequently-used content in CLAUDE.md. Store occasional-use content in skills.'
    },
    replay: {
      badExample: {
        prompt: 'Deploy the app.',
        simulatedResponse: 'Claude loads CLAUDE.md including 800 tokens of deployment instructions it has already read and will not need until next week. Every turn this week wastes those 800 tokens.',
        tokensUsed: 800,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Deploy the app using the deploy skill.',
        simulatedResponse: 'Claude loads the deploy skill (800 tokens) only when asked. Regular development work does not waste tokens on deployment content.',
        tokensUsed: 800,
        roundsNeeded: 1
      },
      insight: 'Content frequency determines storage: daily use in CLAUDE.md, weekly use in skills.'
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
    id: 'w2-c4',
    worldId: 'world-2',
    title: '.claudeignore Gaps',
    type: 'spot-the-bug',
    phase: 'v1',
    scenario: {
      description: 'Your .claudeignore file is incomplete. What large, unnecessary directories are missing from it?',
      context: 'Your current .claudeignore contains:\nnode_modules/\n.env\n.git/\n.DS_Store\n\nBut you also have:\n- dist/ folder (1.2 GB of build output)\n- .next/ folder (800 MB of Next.js build cache)\n- build/ folder (old build artifacts)\n- coverage/ folder (test coverage reports)'
    },
    input: {
      type: 'text',
      placeholder: 'What directories should be added to .claudeignore to prevent Claude from reading unnecessary files?'
    },
    evaluation: {
      keywords: ['dist', 'build', 'next', 'coverage'],
      antiKeywords: [],
      optimalKeywords: ['dist', '.next', 'build', 'coverage', 'cache'],
      caseSensitive: false
    },
    feedback: {
      success: 'Exactly! Build outputs, caches, and generated files waste tokens. Add these to .claudeignore immediately.',
      partial: 'You found some candidates, but there are more large directories that Claude does not need to read.',
      failure: 'Think about which directories contain generated files that Claude does not need to read. Build outputs, caches, and coverage reports are good candidates.',
      explanation: 'A .claudeignore should exclude: build output (dist/, build/), framework caches (.next/, .cache/), test coverage (coverage/), and generated files. These directories can be huge (often 1+ GB) and Claude reading them wastes thousands of tokens. Claude should read only source code and configuration. Everything else in .claudeignore prevents token waste.'
    },
    replay: {
      badExample: {
        prompt: 'Add a new API endpoint.',
        simulatedResponse: 'Claude begins reading the project. Starts with src/ (good). Then reads dist/ (1.2 GB, 15000 tokens). Then reads .next/ (800 MB, 10000 tokens). Then reads coverage/ (500 MB, 7000 tokens). By the time Claude has read enough to start working, 32000 tokens used. Session context exhausted.',
        tokensUsed: 32000,
        roundsNeeded: 1
      },
      goodExample: {
        prompt: 'Add a new API endpoint.',
        simulatedResponse: 'Claude reads .claudeignore. Knows to skip dist/, .next/, build/, coverage/. Reads only src/, package.json, CLAUDE.md (2500 tokens total). 17500 tokens left for actual work.',
        tokensUsed: 2500,
        roundsNeeded: 1
      },
      insight: 'A good .claudeignore prevents Claude from reading 20GB of garbage instead of 500MB of source code.'
    },
    rewards: {
      baseXP: 100,
      oneShotBonus: 50,
      speedBonusXP: 20,
      speedThresholdSeconds: 20,
      tokenEfficiencyBonus: 30,
      tokenBudget: 200
    }
  },
  {
    id: 'w2-c5',
    worldId: 'world-2',
    title: 'CLAUDE.md Section Priority',
    type: 'sequence',
    phase: 'v1',
    scenario: {
      description: 'Order these CLAUDE.md sections by priority. What should Claude read first?',
      context: 'You are deciding what order to present information in CLAUDE.md. Claude reads top to bottom. Some information is critical immediately. Some can wait.'
    },
    input: {
      type: 'sequence',
      items: [
        'Build and test commands (npm run build, npm run test, npm run lint)',
        'Code conventions and style guide (TypeScript rules, naming patterns, file structure)',
        'Project constraints and critical rules (never touch migrations, always use ORM for queries)',
        'Architecture overview and design patterns'
      ]
    },
    evaluation: {
      keywords: ['build', 'convention', 'constraint', 'architecture'],
      antiKeywords: [],
      optimalKeywords: ['build', 'convention', 'constraint', 'architecture'],
      caseSensitive: false
    },
    feedback: {
      success: 'Perfect order! Commands first, then conventions, then constraints, then architecture. This guides Claude to work effectively.',
      partial: 'Close, but one or two sections are out of priority order. Think about what Claude needs to know first to make working code.',
      failure: 'This order would cause Claude to misunderstand your project. Put critical commands and constraints earlier.',
      explanation: 'The correct priority is: (1) Build/test commands—Claude needs to verify its work immediately, (2) Conventions—Claude should follow your style from the start, (3) Constraints—"never touch migrations" is critical safety information, (4) Architecture—background context, useful but not immediately essential. If architecture comes first, Claude might make decisions that violate your constraints before learning about them.'
    },
    replay: {
      badExample: {
        prompt: 'Add a new user authentication feature.',
        simulatedResponse: 'Claude reads architecture section first, understands design patterns. Then reads conventions. Then reads "never touch migrations". Oops, Claude already wrote a migration in the previous response. Back to the drawing board.',
        tokensUsed: 7200,
        roundsNeeded: 3
      },
      goodExample: {
        prompt: 'Add a new user authentication feature.',
        simulatedResponse: 'Claude reads commands (knows how to test), conventions (knows your code style), constraints (never touch migrations). Designs solution correctly from the start.',
        tokensUsed: 3800,
        roundsNeeded: 1
      },
      insight: 'Section order in CLAUDE.md determines whether Claude works correctly from the start or learns through mistakes.'
    },
    rewards: {
      baseXP: 90,
      oneShotBonus: 45,
      speedBonusXP: 20,
      speedThresholdSeconds: 15,
      tokenEfficiencyBonus: 30,
      tokenBudget: 100
    }
  }
];

export { world2Challenges };
