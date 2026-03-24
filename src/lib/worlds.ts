import type { WorldInfo } from './types'

export const WORLDS: WorldInfo[] = [
  {
    id: 'world-1',
    name: 'Foundation',
    tagline: 'Before you type anything',
    phase: 'v1',
    description:
      'Everything before the first real prompt. What Claude Code actually is, how sessions work, what permission modes mean.',
  },
  {
    id: 'world-2',
    name: 'Context Engineering',
    tagline: 'What Claude knows is what you give it',
    phase: 'v1',
    description:
      'The CLAUDE.md as constitution. .claudeignore. Global vs project scope.',
  },
  {
    id: 'world-3',
    name: 'Session Hygiene',
    tagline: 'Context is finite. Spend it well.',
    phase: 'v1',
    description:
      '/compact vs /clear. When to start fresh. Reading context before you hit the wall.',
  },
  {
    id: 'world-4',
    name: 'Commands & Skills',
    tagline: 'Stop retyping the same prompt',
    phase: 'v2',
    description:
      'Built-in skills, custom slash commands, and the skills system.',
  },
  {
    id: 'world-5',
    name: 'Subagents',
    tagline: 'Offload the expensive work',
    phase: 'v2',
    description:
      'Context isolation, Explore vs Plan, and the Master-Clone pattern.',
  },
  {
    id: 'world-6',
    name: 'Hooks',
    tagline: 'Make best practices automatic',
    phase: 'v3',
    description:
      'PreToolUse vs PostToolUse. CLAUDE.md is advisory. Hooks are deterministic.',
  },
  {
    id: 'world-7',
    name: 'Power Workflows',
    tagline: 'The senior developer move',
    phase: 'v3',
    description:
      'Plan mode, Fast mode, git worktrees, parallel sessions, autonomous loops.',
  },
]
