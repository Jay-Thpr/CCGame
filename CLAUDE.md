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
