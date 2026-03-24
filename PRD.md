# PRD: Claude Code — The Game
**Version:** 1.0  
**Status:** Ready for implementation  
**Last updated:** March 2026

---

## 1. Overview

A browser-based gamified learning tool that teaches developers how to use Claude Code effectively. Players progress through 7 worlds, each covering a distinct skill domain. Challenges are scenario-based, hardcoded, and require no API calls. Progress persists across sessions via localStorage.

The core insight: most Claude Code guides are reference docs. This is a game. Players learn by doing — typing real commands, constructing real prompts, making real decisions — in a simulated environment that gives immediate feedback and shows the concrete cost of bad habits vs good ones.

**Target user:** Developer or CS student who has heard of Claude Code, maybe tried it once, and wants to actually get good at it.

**Success metric:** A player who completes Worlds 1–3 can sit down at a hackathon with Claude Code and meaningfully outperform someone who hasn't.

---

## 2. Design Direction

### Aesthetic
Terminal-native dark theme. Not a dark mode toggle — dark is the only mode. The UI should feel like a premium developer tool, not a learning app. Think: the aesthetic of a well-configured Warp terminal crossed with a Linear-style product UI.

- **Background:** Near-black (`#0a0a0a` or equivalent)
- **Primary surface:** Slightly lifted dark (`#111111`)
- **Accent:** Phosphor green (`#4ade80` or `#22c55e`) for success states, active elements, and the token meter
- **Warning:** Amber (`#f59e0b`) for caution states
- **Error:** Muted red (`#ef4444`) for failure
- **Text:** Off-white primary, muted gray secondary
- **Font:** Geist Mono for terminal elements and challenge prompts, Geist Sans for UI text

### Layout
Two-panel split on desktop:
- **Left panel (60%):** The terminal — where challenges happen. Simulated terminal input, scenario context, Claude's simulated response output
- **Right panel (40%):** Dashboard — XP bar, current challenge metadata, token meter, streak counter, world progress

On mobile: single column, terminal first, stats collapsed into a bottom drawer.

### Key UI Principle
The terminal should feel real. Characters render with a subtle typing animation. Claude's "responses" stream in token by token. Correct commands trigger a satisfying visual — wrong ones give a clear, educational error with a nudge toward the right direction, never a dead end.

---

## 3. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | Fast, file-based routing, easy deployment |
| UI Components | shadcn/ui (New York style) | Full code ownership, dark mode native, Radix accessibility |
| Styling | Tailwind CSS v4 | Works seamlessly with shadcn |
| Theme | Custom CSS variables via tweakcn.com | Terminal aesthetic without fighting defaults |
| Fonts | Geist + Geist Mono | Vercel's open font, terminal-native feel |
| Persistence | localStorage | No backend, no auth, zero friction |
| Animation | Framer Motion | Typing effect, panel transitions, XP popups |
| Deployment | Vercel | Zero config with Next.js |
| Claude Code DX | shadcn/skills | Gives Claude Code correct component context |

**No backend. No database. No auth. No API calls.**

---

## 4. Data Model (localStorage)

All game state lives in a single localStorage key: `claude-code-game-state`.

```typescript
interface GameState {
  version: string                    // schema version for future migrations
  createdAt: number                  // unix timestamp
  lastPlayedAt: number

  player: {
    totalXP: number
    level: number                    // derived from totalXP
    streakCount: number              // consecutive one-shots
    currentStreakMultiplier: number  // 1x, 1.5x, 2x
    unlockedThemes: string[]         // ['default', 'matrix', 'github-dark']
    activeTheme: string
    badges: string[]                 // badge IDs earned
  }

  worlds: {
    [worldId: string]: WorldProgress
  }
}

interface WorldProgress {
  status: 'locked' | 'active' | 'complete'
  challenges: {
    [challengeId: string]: ChallengeResult
  }
}

interface ChallengeResult {
  status: 'unseen' | 'attempted' | 'complete'
  attempts: number
  bestScore: {
    xp: number
    oneShot: boolean
    speedBonus: boolean
    tokenEfficiencyRating: 1 | 2 | 3  // 1=poor, 2=ok, 3=optimal
  } | null
  completedAt: number | null
}
```

State is serialized and saved after every challenge completion. On load, state is read and hydrated. If no state exists, a fresh state is initialized with World 1 unlocked.

---

## 5. Challenge Format Spec

Every challenge is a hardcoded TypeScript object conforming to this schema:

```typescript
interface Challenge {
  id: string
  worldId: string
  title: string
  type: ChallengeType
  phase: 'v1' | 'v2' | 'v3'

  scenario: {
    description: string              // The situation the player is in
    context: string                  // Project context shown in terminal header
    hint?: string                    // Optional nudge, shown after 2 failed attempts
  }

  input: ChallengeInput

  evaluation: {
    keywords: string[]               // Required concepts — all must be present
    antiKeywords: string[]           // If present, flag as suboptimal
    optimalKeywords: string[]        // Present = token efficiency bonus
    caseSensitive: boolean
  }

  feedback: {
    success: string                  // Shown on correct
    partial: string                  // Shown when close but not optimal
    failure: string                  // Shown on wrong
    explanation: string              // Always shown after first attempt
  }

  replay: {                          // The good vs bad panel shown on completion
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
    insight: string                  // One-sentence takeaway
  }

  rewards: {
    baseXP: number
    oneShotBonus: number
    speedBonusXP: number             // Awarded if completed under speedThresholdSeconds
    speedThresholdSeconds: number
    tokenEfficiencyBonus: number     // Awarded if optimalKeywords all present
  }
}

type ChallengeType =
  | 'terminal-command'               // Player types a slash command or CLI command
  | 'prompt-builder'                 // Player constructs a prompt for a given task
  | 'decision'                       // Multiple choice: which tool/approach to use
  | 'spot-the-bug'                   // Find what's wrong in a given CLAUDE.md or command
  | 'sequence'                       // Drag or select steps in correct order
  | 'token-optimizer'                // Given a verbose prompt, trim it to minimum effective form

type ChallengeInput =
  | { type: 'text'; placeholder: string }        // Free text input
  | { type: 'select'; options: Option[] }        // Multiple choice
  | { type: 'multiselect'; options: Option[] }   // Pick all that apply
  | { type: 'sequence'; items: string[] }        // Order the steps
```

---

## 6. XP & Reward System

### XP Thresholds by Level
```
Level 1:    0 – 299 XP
Level 2:    300 – 799 XP
Level 3:    800 – 1,499 XP
Level 4:    1,500 – 2,499 XP
Level 5:    2,500 – 3,999 XP
Level 6:    4,000 – 5,999 XP
Level 7:    6,000+ XP
```

### XP Multipliers
- **One-shot bonus:** +50% XP if completed on first attempt
- **Speed bonus:** Flat +20 XP if completed under threshold
- **Token efficiency:** +30 XP if all optimal keywords present
- **Streak multiplier:** 3 consecutive one-shots = 1.5x, 5 = 2x, resets on any non-one-shot

### Example
Base XP 100, one-shot, speed, efficiency, 1.5x streak:
`(100 + 50 + 20 + 30) × 1.5 = 300 XP`

### Token Meter (Visual)
Each challenge has a `tokenBudget` value. The meter fills as the player types. Short, precise prompts stay green. Verbose prompts push into amber. Prompts that use antiKeywords (unnecessary context) push red. This is visual only — it doesn't block submission — but it teaches economy in real time.

---

## 7. The Replay Panel

After every challenge completion (success or failure), a replay panel slides in below the terminal. This is not a separate tab — it's part of the level-completion flow.

**Layout:** Two columns, side by side.

Left column — "Without this skill":
- Shows the naive/bad approach
- Simulated terminal output streaming in
- Token count, rounds needed displayed

Right column — "With this skill":
- Shows the optimal approach (ideally what the player just did, or the model answer)
- Same simulated output
- Token count, rounds needed displayed

**Bottom:** One-sentence insight. Example:
> "Scoping your prompt to a specific file cut token usage by 6×. At scale, this is the difference between running out of credits and finishing the hackathon."

The insight should always connect the mechanic to a real-world consequence the player cares about.

---

## 8. World Map & Phase Plan

### Phase Overview
| Phase | Worlds | Challenges | Build time estimate |
|---|---|---|---|
| **v1 (ship this)** | 1, 2, 3 | ~15 challenges | 1–2 weekends |
| **v2** | 4, 5 | ~12 challenges | 1 weekend |
| **v3** | 6, 7 | ~10 challenges | 1 weekend |

---

### World 1 — Foundation `v1`
**Tagline:** "Before you type anything"

**Concept:** Everything before the first real prompt. What Claude Code actually is, how sessions work, what permission modes mean, and why the first 5 minutes of setup determine the quality of everything after.

**Challenges:**
1. `terminal-command` — Launch Claude Code and run /init. Player types the correct command.
2. `decision` — Choose the right permission mode for each of three scenarios (quick fix, risky refactor, autonomous overnight).
3. `prompt-builder` — @mention the correct files for a given task. Player constructs a prompt using @mentions instead of describing files in prose.
4. `spot-the-bug` — A CLAUDE.md is shown. It has no build/test commands. Player identifies what's missing.
5. `sequence` — Order the correct first-session setup steps (init → write CLAUDE.md → set permission mode → first prompt).

**Replay themes:**
- Permission mode wrong → Claude asks clarifying questions every step vs executes cleanly
- No @mentions → Claude reads the whole codebase vs reads 2 files

---

### World 2 — Context Engineering `v1`
**Tagline:** "What Claude knows is what you give it"

**Concept:** The CLAUDE.md as constitution. .claudeignore. Global vs project scope. The critical distinction: CLAUDE.md is always-on, skills are on-demand — putting skill content in CLAUDE.md wastes tokens every single turn.

**Challenges:**
1. `prompt-builder` — Write a CLAUDE.md for a given project description. Evaluated on: has build/test commands, has conventions, under 3000 tokens, no skill content buried in it.
2. `token-optimizer` — A bloated CLAUDE.md is shown. Trim it. Remove what belongs in a skill file, remove what's redundant.
3. `decision` — Given a piece of project knowledge, decide: CLAUDE.md, skill file, or neither.
4. `spot-the-bug` — A .claudeignore is missing node_modules and dist. Player identifies and adds the correct entries.
5. `sequence` — Order CLAUDE.md sections by priority (build/run commands first, conventions second, constraints third).

**Replay themes:**
- 8000-token CLAUDE.md vs 2000-token CLAUDE.md: cost per session shown
- Skill content in CLAUDE.md: paid every turn vs loaded only when needed

---

### World 3 — Session Hygiene `v1`
**Tagline:** "Context is finite. Spend it well."

**Concept:** /compact vs /clear. When to start fresh. Reading /context before you hit the wall. /cost awareness. The session-per-feature discipline. /resume. How context rot makes Claude progressively worse.

**Challenges:**
1. `decision` — Scenario: you're 80% through context on a long session. New task arrives. /compact, /clear, or new session?
2. `terminal-command` — /compact with a focus instruction. Player must include the focus argument, not just /compact alone.
3. `decision` — Three scenarios, each needs a different response: continue in session / compact / clear / new session.
4. `spot-the-bug` — A developer clears context mid-session while Claude still has critical auth logic in context. What was lost? What should they have done?
5. `token-optimizer` — Given a session at 78% context, player trims the prompt to only carry forward what's needed.

**Replay themes:**
- /clear when you needed /compact: what context was lost and why it mattered
- No /compact vs proactive /compact at 80%: session length and quality difference

---

### World 4 — Commands & Skills `v2`
**Tagline:** "Stop retyping the same prompt"

**Concept:** Built-in skills (/diff, /review, /simplify, /loop, /export, /voice). Custom slash commands. The skills system. CLAUDE.md vs skills: the mental model of always-on vs on-demand. Writing skill descriptions as triggers not summaries.

**Challenges:**
1. `decision` — Given 5 workflows, classify each: belongs in CLAUDE.md, custom slash command, or skill file.
2. `terminal-command` — Invoke /diff after a multi-file edit. Player must use /diff not describe what they want to compare.
3. `prompt-builder` — Write a skill description field for a deployment skill. Evaluated on: phrased as a trigger ("use when..."), not a summary.
4. `spot-the-bug` — A custom command file is shown. It uses $ARGUMENT incorrectly. Player identifies the bug.
5. `token-optimizer` — Convert a long manual prompt the player types every day into a slash command.

**Replay themes:**
- Retyping the same deployment checklist vs /deploy: time and error rate
- Bad skill description (never auto-triggers) vs well-written trigger

---

### World 5 — Subagents `v2`
**Tagline:** "Offload the expensive work"

**Concept:** Why subagents exist (context isolation). Explore vs Plan vs general-purpose. The Master-Clone pattern vs Lead-Specialist. When custom subagents create brittleness. How subagents keep your main context clean while doing heavy lifting.

**Challenges:**
1. `decision` — Given a task (scan 60 files for auth patterns), decide: do in main session, Explore subagent, or Plan subagent.
2. `prompt-builder` — Construct a prompt that correctly delegates to a subagent using @-mention syntax.
3. `decision` — Three subagent architecture options shown (custom specialists, Master-Clone, all in main). Pick the most context-efficient for a complex refactor.
4. `spot-the-bug` — A custom subagent definition is shown. It has no description field. Player identifies why it will never auto-trigger.
5. `sequence` — Order the steps of a correct subagent delegation flow.

**Replay themes:**
- 50-file scan in main session vs subagent: context window fill comparison (visual)
- Lead-Specialist subagent creating context gatekeeping vs Master-Clone staying flexible

---

### World 6 — Hooks `v3`
**Tagline:** "Make best practices automatic"

**Concept:** PreToolUse vs PostToolUse. CLAUDE.md is advisory (~80% reliable). Hooks are deterministic (100%). Auto-formatting hook. PreCompact hooks to preserve critical instructions. The three hook handler types: command, prompt, agent. The 12 lifecycle events.

**Challenges:**
1. `decision` — For each of 4 rules, decide: CLAUDE.md advisory or hook enforcement. (Always run Prettier after edit → hook. Use conventional commits → CLAUDE.md)
2. `prompt-builder` — Write a PostToolUse hook that runs Prettier after every file write. Player constructs the JSON config.
3. `spot-the-bug` — A hook config fires at the wrong lifecycle event (PostToolUse when it should be PreToolUse). Player identifies and corrects.
4. `decision` — Three hook handler types: command / prompt / agent. Match each to the right use case.
5. `token-optimizer` — A developer has 15 rules in CLAUDE.md. 4 of them should be hooks. Player identifies which ones.

**Replay themes:**
- CLAUDE.md formatting rule (ignored 20% of time) vs PostToolUse hook (never ignored)
- Context lost after compaction vs PreCompact hook preserving critical instructions

---

### World 7 — Power Workflows `v3`
**Tagline:** "The senior developer move"

**Concept:** Plan mode halving token consumption. Fast mode for iteration vs standard for cost efficiency. Git worktrees for parallel sessions. Parallel bash scripting for large refactors. SSH/remote sessions. The autonomous loop pattern. Knowing when to reach for the CLI vs desktop.

**Challenges:**
1. `decision` — Scenario: starting a large refactor. Enable Plan mode, Auto mode, or just prompt? Pick and justify.
2. `terminal-command` — Activate Plan mode via keyboard shortcut. Player must use Shift+Tab not type a command.
3. `decision` — Five scenarios: which runs in Fast mode (interactive debugging) vs standard (batch/CI)?
4. `sequence` — Order a correct overnight autonomous task setup (CLAUDE.md → .claudeignore → permission mode → task prompt → dontAsk).
5. `prompt-builder` — Write an autonomous loop prompt with correct guardrails (stop condition, file scope, no destructive actions without approval).

**Replay themes:**
- Code review without Plan mode (38k tokens) vs with Plan mode (18k tokens): meter visualization
- Autonomous prompt without guardrails vs with guardrails: what can go wrong

---

## 9. Unlockable Cosmetics

Terminal themes unlocked at level milestones:

| Theme | Unlock | Description |
|---|---|---|
| Default | Start | Dark green on near-black |
| Phosphor | Level 2 | Amber phosphor monitor aesthetic |
| Matrix | Level 3 | Classic green cascade |
| Solarized | Level 4 | Warm dark solarized palette |
| GitHub Dark | Level 5 | GitHub's dark mode exactly |
| Tokyo Night | Level 6 | Purple-accented Tokyo Night |
| ??? | Level 7 | Hidden. Unlocked only by completing all 7 worlds. |

Cosmetic themes are purely CSS variable swaps. Zero engineering cost once the variable system is set up correctly.

---

## 10. Badge System

| Badge | Trigger |
|---|---|
| First Blood | Complete first challenge |
| One-Shot | Complete any challenge on first try |
| Speed Demon | Complete any challenge under half the time threshold |
| Token Miser | Complete a challenge with optimal token efficiency |
| Streak × 3 | 3 consecutive one-shots |
| Streak × 5 | 5 consecutive one-shots |
| World Complete | Finish all challenges in any world |
| Hooks Master | Complete World 6 with all one-shots |
| Full Send | Complete all 7 worlds |
| Ghost | Complete a challenge with zero attempts shown (instant one-shot, no hint viewed) |

---

## 11. Component Architecture

```
app/
├── page.tsx                    # World map / home screen
├── world/[worldId]/
│   └── page.tsx               # World detail + challenge list
├── challenge/[challengeId]/
│   └── page.tsx               # Challenge view (terminal + dashboard)
└── layout.tsx                 # Font loading, theme provider

components/
├── terminal/
│   ├── TerminalWindow.tsx     # Left panel shell
│   ├── TerminalInput.tsx      # The input field
│   ├── TerminalOutput.tsx     # Streaming simulated response
│   └── TokenMeter.tsx         # Real-time token bar
├── dashboard/
│   ├── XPBar.tsx              # Level + progress
│   ├── StreakCounter.tsx
│   ├── ChallengeMetadata.tsx  # Title, type, scenario
│   └── StatsPanel.tsx         # Attempts, time, efficiency
├── replay/
│   ├── ReplayPanel.tsx        # Slides in on completion
│   ├── ReplayColumn.tsx       # Bad or good side
│   └── InsightBar.tsx         # The one-sentence takeaway
├── world/
│   ├── WorldMap.tsx           # The overworld
│   ├── WorldCard.tsx          # Locked/active/complete
│   └── ChallengeList.tsx
├── rewards/
│   ├── XPPopup.tsx            # Floats up on earn
│   ├── BadgeNotification.tsx
│   └── ThemeUnlock.tsx
└── ui/                        # shadcn components live here

lib/
├── game-state.ts              # localStorage read/write
├── xp.ts                      # Level/XP calculations
├── evaluator.ts               # Challenge evaluation logic
└── challenges/                # All challenge data
    ├── world-1.ts
    ├── world-2.ts
    └── ...

hooks/
├── useGameState.ts            # Global state hook
├── useChallenge.ts            # Current challenge logic
└── useTimer.ts                # Speed bonus timer
```

---

## 12. Evaluation Logic

The evaluator is the core engine. It runs on every submission.

```typescript
function evaluateSubmission(
  input: string,
  challenge: Challenge
): EvaluationResult {

  const normalized = input.toLowerCase().trim()

  const hasAllRequired = challenge.evaluation.keywords
    .every(kw => normalized.includes(kw.toLowerCase()))

  const hasAntiKeywords = challenge.evaluation.antiKeywords
    .some(kw => normalized.includes(kw.toLowerCase()))

  const hasOptimalKeywords = challenge.evaluation.optimalKeywords
    .every(kw => normalized.includes(kw.toLowerCase()))

  if (!hasAllRequired) {
    return { status: 'failure', tokenEfficiency: 1 }
  }

  if (hasAntiKeywords) {
    return { status: 'partial', tokenEfficiency: 2 }
  }

  return {
    status: 'success',
    tokenEfficiency: hasOptimalKeywords ? 3 : 2
  }
}
```

For `decision` and `multiselect` challenges, evaluation is exact match against correct option IDs. For `sequence` challenges, evaluation checks array equality. For `spot-the-bug`, evaluation checks that the player's response contains the identification keywords and optionally a correction.

The evaluator never hard-fails on case or whitespace. It's generous about formatting, strict about concepts.

---

## 13. v1 Build Checklist

Before shipping v1:

- [ ] Game state initializes and persists correctly across page reloads
- [ ] World 1, 2, 3 fully implemented with all challenges
- [ ] Token meter animates in real time during prompt-builder challenges
- [ ] Replay panel appears correctly on every completion
- [ ] XP accumulates, level advances, XP bar animates
- [ ] Streak counter increments and resets correctly
- [ ] Speed bonus timer runs and awards correctly
- [ ] At least 3 terminal themes unlockable (Default, Phosphor, Matrix)
- [ ] All badges for Worlds 1–3 awardable
- [ ] Mobile layout works (single column, bottom stats drawer)
- [ ] CLAUDE.md written for this project with correct build/dev/lint commands
- [ ] Deployed to Vercel

---

## 14. Out of Scope for v1

- Leaderboards or any social features
- User accounts or cloud sync
- Custom challenge creation
- Multiplayer / shared sessions
- Analytics or telemetry
- Worlds 4–7 implementation (architecture should support them, implementation deferred)
- Sound effects (can add in v2 without architectural changes)

---

## 15. CLAUDE.md Starter (for this project)

When you create the project, seed CLAUDE.md with:

```markdown
# Claude Code — The Game

## Stack
- Next.js 15 App Router
- shadcn/ui New York style
- Tailwind CSS v4
- Framer Motion
- TypeScript strict mode

## Commands
- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Type check: `npx tsc --noEmit`

## Conventions
- All components in /components, shadcn components in /components/ui
- Game state logic only in /lib/game-state.ts — never inline
- Challenge data only in /lib/challenges/ — never inline in components
- No default exports
- Tailwind only, no inline styles, no CSS modules

## Key constraints
- No API calls anywhere — this is fully static/client-side
- All persistence through localStorage only
- Challenge evaluation is keyword-based — see /lib/evaluator.ts
- Never modify /components/ui/* directly — extend via wrapper components
```