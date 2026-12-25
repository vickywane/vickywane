# Agent instructions

Instructions for AI coding agents (Claude Code, Copilot, Cursor and others) working in this repo. `CLAUDE.md` imports this file.

## Design: the Pencil file is the source of truth

All visual design lives in **[`design/portfolio.pen`](design/portfolio.pen)**, a [Pencil](https://pencil.dev) file in this repo. Its pictures are in `design/images` and its shaders in `design/shaders`. Figma is no longer used: don't read designs from the old Figma file or write to it.

`.pen` files are encrypted. Read and edit them only with the Pencil MCP tools (`mcp__pencil__*`) or the Pencil app, never as text. Without either, say so and ask the owner; don't guess at the design.

| Page in the file | What it is |
|---|---|
| **Live Site (Home)**, **(Blog)**, **(Article)**, **(History)**, **(Projects)**, **(Project)** | What the site looks like, per breakpoint. These must match the code. Frames named "Old …" or "Experiment …" are history. |
| **Components & assets** | Shared components (header, footer, banners, cards…) with variants per device. Explorations boards also live here. |
| **Home redesign — section variants**, **Proposed — …** | Explorations and proposals. Not shipped, so don't implement them unless asked. |
| **Archive — …** | History. Don't edit it. |

### Before changing any UI

1. **Find the design first.** Locate the frame or component in the Pencil file for the screen you're touching. Implement from it, and don't invent layout, spacing, colour, type or copy treatment in code.
2. **Use the file's tokens.** Colours come from the `color/*` variables (they map to the `@theme` colours in `apps/frontend/src/styles/globals.css`). Fonts are Space Grotesk (display), Roboto Flex (body) and Roboto Mono (labels/code). Don't hardcode values that a token covers.

### While iterating: don't edit the design file

Don't update the design for each tweak, fix or round of feedback. The owner's requests in chat are the spec while a change is in progress.

- Make the change in code and keep a running list of what the design file will need: frames, components, notes.
- **Exception: open design questions.** If the owner asks to explore or compare options, or the right look is unclear, put a few variants side by side on an explorations board in *Components & assets* and let the owner pick. Only build a board when it's needed to make that decision.

### Once per PR: sync the design file

Every PR that changes what users see must leave the Pencil file matching the code, in one pass, before the PR is marked ready. Commit the `.pen` file, and any new images, in the same PR.

- **Update** the *Live Site* frames and the components they use. If an explorations board led to the change, promote the chosen variant and mark the board as decided.
- **Behaviour a frame can't draw** (motion, drag physics, hover/press, what a link opens) goes in a note next to the frame.
- **If code had to deviate** from the design (a technical limit, accessibility, real content that doesn't fit), make the design match what ships and say why in the PR. Never leave it showing something the site doesn't do.
- **Name the page and frames** you implemented or updated in the PR description. Review (`.claude/skills/pr-review/SKILL.md`) flags a visual change that names none, or a design or note that has drifted from the diff.

When unsure whether something counts as a visual change, treat it as one.

## Repo basics

- pnpm 10 + Turborepo, Node 22 (`.nvmrc`). The base branch is `master`.
- Frontend: `apps/frontend` (Next.js 16 App Router, Tailwind 4 + styled-components, framer-motion). Tests: `pnpm --dir apps/frontend exec jest`.
- CMS: `apps/sanity` (Sanity Studio v6). A field change must agree across the schema, the GROQ query (`apps/frontend/src/data/gqols`) and the types (`apps/frontend/src/data/schema.ts`).
- The build does not typecheck (`ignoreBuildErrors`), so run `tsc --noEmit` yourself and don't add new errors.
- Reviews follow `.claude/skills/pr-review/SKILL.md`.
