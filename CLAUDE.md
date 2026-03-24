# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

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

## Known issues
**Read `GAPS.md` before touching `challenge/[challengeId]/page.tsx` or `useGameState.ts`.** It documents 12 compile-breaking bugs (wrong prop names, missing fields, bad function signatures) and several logic/missing-feature gaps between the PRD and the current implementation.

## Architecture

### Data flow
`/challenge/[challengeId]` → `useChallenge()` loads challenge → user submits → `evaluator.evaluateSubmission()` → `useGameState.completeChallenge()` → `checkAndAwardBadges()` → `saveGameState()` → unlock next world if complete

### Key files
- `/src/lib/game-state.ts` — all game state logic + localStorage persistence. `GameState` shape lives here.
- `/src/lib/evaluator.ts` — keyword-based evaluation engine. Returns `{ status, tokenEfficiency }`. Keyword matching is case-insensitive substring after normalization. `select`/`multiselect`/`sequence` challenges use exact match against option IDs / array equality, not keyword logic.
- `/src/lib/types.ts` — all shared TypeScript interfaces. Note: `Challenge.rewards` is missing `tokenBudget` (needed by `TokenMeter`); add it before wiring the token meter.
- `/src/lib/challenges/` — one file per world (world-1.ts … world-3.ts) + index.ts that exports searchable maps. world-4.ts … world-7.ts do not exist yet (v2/v3 scope).
- `/src/lib/worlds.ts` — 7 world definitions (v1: worlds 1–3, v2: 4–5, v3: 6–7)
- `/src/lib/themes.ts` — 7 terminal themes, unlocked by player level
- `/src/lib/xp.ts` — XP rewards, level thresholds (7 levels), streak multipliers (1×/1.5×/2×)
- `/src/hooks/useGameState.ts` — wraps game-state.ts for React; handles theme application
- `/src/hooks/useChallenge.ts` — challenge interaction: input state, evaluation, hints (shown after 2 attempts), replay (shown after 3+)
- `/src/hooks/useTimer.ts` — elapsed time for speed bonuses
- `/src/components/WelcomeScreen.tsx` — shown on first load before world map

### Challenge structure
Each challenge has: `scenario`, `input` (text/select/multiselect/sequence), `evaluation` (keywords + antiKeywords + optimalKeywords), `feedback` (success/partial/failure/explanation), `replay` (bad/good examples + insight), and `rewards` (baseXP + bonuses).

6 challenge types: `terminal-command`, `prompt-builder`, `decision`, `spot-the-bug`, `sequence`, `token-optimizer`. `multiselect` and `select` are `ChallengeInput` variants, not separate `ChallengeType` values.

## Conventions
- All components in /src/components, shadcn components in /src/components/ui
- Game state logic only in /src/lib/game-state.ts — never inline
- Challenge data only in /src/lib/challenges/ — never inline in components
- Named exports only, no default exports (except Next.js pages)
- Tailwind only, no inline styles, no CSS modules

## Key constraints
- No API calls anywhere — this is fully static/client-side
- All persistence through localStorage only
- Challenge evaluation is keyword-based — see /src/lib/evaluator.ts
- Never modify /src/components/ui/* directly — extend via wrapper components
