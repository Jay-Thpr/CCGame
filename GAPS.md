# GAPS.md — PRD vs Current Implementation

Cross-reference of PRD.md against the actual codebase. Organized by severity: compile-breaking bugs first, then logic bugs, then missing features.

---

## 1. Compile-Breaking Bugs

These will cause TypeScript errors or runtime crashes.

### 1.1 `challenge/[challengeId]/page.tsx` — Wrong props passed to `XPBar`

- **Current:** `<XPBar currentXP={gameState.player.currentLevelXP} nextLevelXP={gameState.player.nextLevelXP} level={gameState.player.level} />`
- **Reality:** `XPBar` accepts a single `totalXP: number` prop. `currentLevelXP` and `nextLevelXP` do not exist on `GameState.player`.
- **Fix:** Change to `<XPBar totalXP={gameState.player.totalXP} />`

### 1.2 `challenge/[challengeId]/page.tsx` — Wrong prop on `StreakCounter`

- **Current:** `<StreakCounter streak={gameState.player.streak} />`
- **Reality:** `GameState.player` has `streakCount`, not `streak`.
- **Fix:** Change to `streakCount={gameState.player.streakCount}`

### 1.3 `challenge/[challengeId]/page.tsx` — `evaluationResult.isCorrect` doesn't exist

- **Current:** `if (evaluationResult.isCorrect)`
- **Reality:** `EvaluationResult` only has `status: 'success' | 'partial' | 'failure'`. No `isCorrect` field.
- **Fix:** Change to `if (evaluationResult.status === 'success')`

### 1.4 `challenge/[challengeId]/page.tsx` — `evaluationResult.replaySteps` doesn't exist

- **Current:** `<ReplayPanel steps={evaluationResult?.replaySteps || []} onClose={() => {}} />`
- **Reality:** `EvaluationResult` has no `replaySteps`. `ReplayPanel` expects `badExample`, `goodExample`, `insight`, `isVisible` — not `steps`/`onClose`.
- **Fix:** Pass props from `challenge.replay` directly: `<ReplayPanel badExample={challenge.replay.badExample} goodExample={challenge.replay.goodExample} insight={challenge.replay.insight} isVisible={showReplay && isComplete} />`

### 1.5 `challenge/[challengeId]/page.tsx` — `challenge.tokenLimit` doesn't exist

- **Current:** `<TokenMeter value={currentInput.length} max={challenge.tokenLimit || 500} />` and `tokenLimit={challenge.tokenLimit}` passed to `StatsPanel`.
- **Reality:** `Challenge` interface has no `tokenLimit` field. PRD §6 calls this `tokenBudget`.
- **Fix:** Add `tokenBudget: number` to `Challenge.rewards` in `types.ts`, then reference `challenge.rewards.tokenBudget`. Update all challenge data files to include it.

### 1.6 `challenge/[challengeId]/page.tsx` — `TokenMeter` props mismatch

- **Current:** `<TokenMeter value={...} max={...} />`
- **Reality:** `TokenMeter` expects `currentLength: number` and `optimalLength: number`.
- **Fix:** `<TokenMeter currentLength={currentInput.length} optimalLength={challenge.rewards.tokenBudget} />`

### 1.7 `challenge/[challengeId]/page.tsx` — `challenge.difficulty` doesn't exist

- **Current:** `challenge.difficulty` used in `ChallengeMetadata` and in the inline type/difficulty display block.
- **Reality:** `Challenge` interface has no `difficulty` field and the PRD does not specify one.
- **Fix:** Remove `difficulty` prop from `ChallengeMetadata` and remove the difficulty display block.

### 1.8 `challenge/[challengeId]/page.tsx` — `challenge.options` and `challenge.sequenceItems` don't exist at top level

- **Current:** `challenge.options || []` passed to `SelectInput`, `challenge.sequenceItems || []` passed to `SequenceInput`.
- **Reality:** These live at `challenge.input.options` and `challenge.input.items` respectively.
- **Fix:**
  - `(challenge.input as { type: 'select'; options: Option[] }).options`
  - `(challenge.input as { type: 'sequence'; items: string[] }).items`
  - Or narrow the type with a type guard before rendering.

### 1.9 `challenge/[challengeId]/page.tsx` — `challenge.hint` doesn't exist at top level

- **Current:** `{challenge.hint}` displayed in the hint block.
- **Reality:** Hint lives at `challenge.scenario.hint`.
- **Fix:** Change to `{challenge.scenario.hint}`

### 1.10 `challenge/[challengeId]/page.tsx` — `completeChallenge` called with wrong signature

- **Current:** `completeChallenge(challengeId, earnedXP || 0)`
- **Reality:** `useGameState.completeChallenge` signature is `(challengeId: string, worldId: string, result: { xp, oneShot, speedBonus, tokenEfficiencyRating })`.
- **Fix:** Pass all required arguments. The `challenge.worldId` and evaluation data are available in scope:
  ```ts
  completeChallenge(challengeId, challenge.worldId, {
    xp: earnedXP || 0,
    oneShot: attempts === 1,
    speedBonus: elapsed <= challenge.rewards.speedThresholdSeconds,
    tokenEfficiencyRating: evaluationResult.tokenEfficiency,
  })
  ```

### 1.11 `useGameState.ts:136` — `const` reassignment

- **Current:** `newState = unlockNextWorld(newState, worldId)` but `newState` is declared `const` on line 72.
- **Fix:** Either declare `newState` with `let`, or merge the return value: `const unlockedState = unlockNextWorld(newState, worldId)` and use `unlockedState` from that point on.

### 1.12 `challenge/[challengeId]/page.tsx` — `nextChallenge()` returns `string | null`, not `Challenge | null`

- **Current:** `router.push(\`/challenge/${nextChallenge()?.id}\`)`
- **Reality:** `useChallenge.nextChallenge()` returns the next challenge's `id` as a string, not a Challenge object. `.id` is always `undefined`.
- **Fix:** `router.push(\`/challenge/${nextChallenge()}\`)`

---

## 2. Logic Bugs

These compile but behave incorrectly at runtime.

### 2.1 Speed bonus is hardcoded to `false`

- **File:** `src/hooks/useChallenge.ts:97`
- **Current:** `const speedBonus = false // Will be determined by parent timer`
- **Reality:** The timer runs in `page.tsx` and `elapsed` is available there, but it is never passed to `useChallenge` or to `completeChallenge`. Speed bonuses are never awarded.
- **Fix:** Accept an `elapsedSeconds` argument in the `submit` callback (or via hook options), then compare against `challenge.rewards.speedThresholdSeconds`.

### 2.2 Badge detection uses stale empty `prevBadges`

- **File:** `src/app/challenge/[challengeId]/page.tsx:65-69`
- **Current:** `useEffect(() => { if (gameState?.player.badges) { setPrevBadges(gameState.player.badges) } }, [])` — runs once on mount with empty state.
- **Reality:** `prevBadges` is always `[]` at mount (game state loads async). After `completeChallenge` mutates state, comparing the new badge list to `[]` will always show all badges as "new", not just newly earned ones.
- **Fix:** Capture `prevBadges` immediately before calling `completeChallenge`, not on mount.

### 2.3 Replay panel never shows on challenge failure

- **File:** `src/app/challenge/[challengeId]/page.tsx:397`
- **Current:** `{showReplay && isComplete && <ReplayPanel ... />}` — gated on `isComplete`, which is only set to `true` on success.
- **PRD §7:** "After every challenge completion (success or failure), a replay panel slides in."
- **Fix:** The replay panel should show on terminal failure (after exhausting attempts) as well. A separate `isFailed` state should be set when the player gives up, and the gate should be `showReplay && (isComplete || isFailed)`.

### 2.4 `useGameState.completeChallenge` doesn't update `attempts` on the `ChallengeResult`

- **File:** `src/hooks/useGameState.ts:91-102`
- **Current:** Sets `status`, `completedAt`, and `bestScore`, but never writes `challengeResult.attempts`. The `attempts` count stays at `0` in localStorage.
- **Fix:** Add `challengeResult.attempts = attempts` (pass `attempts` into the result argument, or increment from existing state).

### 2.5 Token meter doesn't respond to anti-keywords

- **PRD §6:** "Prompts that use antiKeywords (unnecessary context) push red."
- **Reality:** `TokenMeter` only reacts to character length vs `optimalLength`. Anti-keyword detection is in `evaluateSubmission` (called on submit), not wired to real-time input.
- **Fix:** In the challenge page, detect anti-keywords in `currentInput` as the user types and pass a flag to `TokenMeter` to force red state independent of length.

---

## 3. Missing Features (specified in PRD, not yet implemented)

### 3.1 Four badge conditions not implemented

- **File:** `src/lib/game-state.ts:15-23`, `checkAndAwardBadges`
- **PRD §10:** Specifies 10 badges. Only 6 are implemented. Missing:

| Badge | Trigger | Implementation notes |
|---|---|---|
| `world-complete` | Finish all challenges in any world | World status is set to `'complete'` in `useGameState.ts:135` — call `checkAndAwardBadges` after that check, or add it as a second pass inside `checkAndAwardBadges` with full state access. |
| `hooks-master` | Complete World 6 with all one-shots | Requires checking that every challenge in `world-6` has `bestScore.oneShot === true`. |
| `full-send` | Complete all 7 worlds | Check that all worlds have `status === 'complete'`. |
| `ghost` | One-shot with no hint viewed | Requires a `hintViewed` boolean on `ChallengeResult` (see §3.2). |

### 3.2 `hintViewed` not tracked in `ChallengeResult`

- **Required by:** Ghost badge (§3.1)
- **Fix:** Add `hintViewed: boolean` to `ChallengeResult` in `types.ts`. Set it to `true` in `useChallenge.ts` when `showHint` becomes `true`. Pass it through `completeChallenge`.

### 3.3 `ThemeUnlock` notification never triggered

- **File:** `src/components/rewards/ThemeUnlock.tsx` exists but is never imported or used.
- **PRD §9:** New themes unlock at level milestones.
- **Fix:** In `useGameState.completeChallenge`, after recalculating `player.level`, check if the new level unlocks a theme (via `getThemeById` or a level→theme map from `themes.ts`). If so, add it to `player.unlockedThemes` and return the new theme name so the page can show `<ThemeUnlock />`.

### 3.4 Mobile layout — stats bottom drawer not implemented

- **PRD §2:** "On mobile: single column, terminal first, stats collapsed into a bottom drawer."
- **Reality:** The challenge page uses `grid-cols-1 lg:grid-cols-[60%_1fr]`, so on mobile the stats stack below the terminal (not in a drawer). The `Sheet` component exists in `/src/components/ui/sheet.tsx` but is unused.
- **Fix:** On mobile (`< lg`), render a sticky bottom bar with a "Stats" button that opens the right-panel content in a `Sheet`.

### 3.5 `tokenBudget` missing from `Challenge` type and challenge data

- **PRD §6:** "Each challenge has a `tokenBudget` value. The meter fills as the player types."
- **Reality:** `Challenge.rewards` has no `tokenBudget`. `TokenMeter` falls back to hardcoded `500` in the page.
- **Fix:** Add `tokenBudget: number` to the `rewards` block in `Challenge` interface (`types.ts`). Add it to every challenge in `world-1.ts`, `world-2.ts`, `world-3.ts` (relevant primarily for `prompt-builder` and `token-optimizer` types).

### 3.6 Scenario description not streamed

- **PRD §2:** "Characters render with a subtle typing animation. Claude's 'responses' stream in token by token."
- **Reality:** `TerminalOutput` supports streaming via `isStreaming` prop, but the challenge page passes the scenario description without `isStreaming={true}`.
- **Fix:** Pass `isStreaming={true}` to the `TerminalOutput` rendering `challenge.scenario.description`.

### 3.7 World 4–7 challenge data files missing

- **File:** `src/lib/challenges/index.ts` only imports worlds 1–3.
- **PRD §8:** Defines full challenge specs for Worlds 4–7 (v2/v3, deferred from v1 but architecture must support them).
- **Files to create:** `world-4.ts`, `world-5.ts`, `world-6.ts`, `world-7.ts` in `src/lib/challenges/`, then import them in `index.ts`.
- **Note:** These are out-of-scope for v1 per PRD §14, but the index should at minimum export empty arrays so the world pages render correctly for locked worlds.

### 3.8 `ChallengeMetadata` receives `difficulty` prop that doesn't exist

- **File:** `src/app/challenge/[challengeId]/page.tsx:348`
- **Current:** `<ChallengeMetadata title={challenge.title} type={challenge.type} difficulty={challenge.difficulty} />`
- **PRD:** No `difficulty` field specified anywhere. `Challenge` interface doesn't include it.
- **Fix:** Remove `difficulty` from `ChallengeMetadata` props and the inline difficulty display block in the right panel (lines 376–391 in page.tsx).

---

## 4. PRD Checklist Status (§13)

| Item | Status | Notes |
|---|---|---|
| Game state initializes and persists correctly | ✅ | Works. |
| World 1, 2, 3 fully implemented | ✅ | Challenge data files exist with 5 challenges each. |
| Token meter animates in real time | ⚠️ | Animates on length only. Anti-keyword color not wired (§2.5). Props mismatch (§1.6). |
| Replay panel appears on every completion | ❌ | Never shows on failure (§2.3). Props mismatch (§1.4). |
| XP accumulates, level advances, XP bar animates | ⚠️ | XP logic correct. XPBar props wrong in page (§1.1). |
| Streak counter increments and resets | ⚠️ | Logic correct in useGameState. Wrong prop name in page (§1.2). |
| Speed bonus timer runs and awards correctly | ❌ | Timer runs but speed bonus is always `false` (§2.1). |
| At least 3 terminal themes unlockable | ✅ | 7 themes defined. Unlock logic exists. ThemeUnlock notification not shown (§3.3). |
| All badges for Worlds 1–3 awardable | ⚠️ | 6 of 10 badges implemented. `world-complete`, `ghost`, etc. missing (§3.1). Ghost requires new field (§3.2). |
| Mobile layout works | ❌ | No bottom stats drawer (§3.4). |
| CLAUDE.md written | ✅ | Done. |
| Deployed to Vercel | ❌ | Not yet deployed. |
