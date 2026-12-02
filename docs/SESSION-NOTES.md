# Session notes (handoff)

Project: Morgue Drawer, Kiroween 2026, Costume Contest category.
Submit deadline: 4 Dec 2026, 14:00 PT. Max 3 people per team. Project must be built after 30 Oct 2026.

## Decisions made
- Idea: subscriptions as morgue drawers (declare dead = cancel, resuscitate = keep, zombie = still charging).
- Languages: English primary, Indonesian second (EN | ID toggle). Currency: USD (en) / IDR (id), user can change.
- Cancellation help: offline templates only. No AI scripts for now.
- Tooling: Kiro CLI, local project, parallel sub-agents ("bots") with separate folders.
- Stack: Vite, React, TypeScript, Vitest, fast-check. Static app, data in localStorage.

## Current state
- Foundation, UI, Autopsy/Import and Certificate work are all merged and committed. Typecheck, 122 tests and build pass.
- Browser smoke test (Edge, headless, production build) passed: demo data, open drawer with Enter, autopsy panel, declare dead, savings update, certificate PNG download, zombie flow, paste import with a bad line, EN/ID switch, no horizontal overflow at 390px.
- Fixed after smoke test: switching language no longer changes the currency once subscriptions exist (totals used to drop to 0).
- Not done: reduced-motion and contrast checks (U-8 still open), deploy, demo video, Devpost form, final polish.

## Known polish items
- Skull on the certificate touches the title; add spacing.
- An open drawer sits in one narrow grid column and leaves empty space beside it; consider spanning the full row.
- "Press Escape to close" hint overlaps the autopsy panel border.
- Escape in the autopsy panel also closes the drawer.
- Pasted amounts use "." as decimal separator only.

## Next steps (planned order)
1. Foundation bot: morgue-core tasks S-3 to S-7 (`.kiro/specs/morgue-core/tasks.md`).
2. Then three parallel bots on separate folders:
   - UI bot: `src/ui/` (U-1 to U-4, U-7)
   - Autopsy and import bot: `src/features/autopsy/`, `src/features/import/` (U-5, U-6)
   - Certificate bot: `src/features/certificate/` (C-1 to C-3)
3. Integrate, run `npm test` and `npm run build`, check the UI in a browser.
4. Deploy (done on Netlify: https://remarkable-twilight-8ce294.netlify.app/; GitHub Pages workflow removed because the GitHub account was locked for a billing issue), README polish, demo video (2-3 min), Devpost submission.

## Open items
- Hooks in `.kiro/hooks/*.kiro.hook` use the IDE format. Not verified that Kiro CLI loads them.
- `parseState` validation is shallow (task S-3).
- Git commits use a placeholder identity (dev@example.com). Set the real one before publishing.
- Move `BLUEPRINT.md` into `docs/` before making the repo public (optional).
- Team members: bots do the build work, but the human must register and submit on Devpost.

## How to resume
Open a terminal in `C:\Users\spice\morgue-drawer`, run `npm install` if `node_modules` is missing, then `npm test` to confirm a clean start. Tell the agent: "Read docs/SESSION-NOTES.md and BLUEPRINT.md, then start the Foundation bot."

