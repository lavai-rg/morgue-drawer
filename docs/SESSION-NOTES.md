# Session notes (handoff)

Project: Morgue Drawer, Kiroween 2026, Costume Contest category.
Submit deadline: **4 Dec 2026, 14:00 Pacific Time** (= 5 Dec 05:00 WIB). Max 3 people per team. Project must be built after 30 Oct 2026.

## Links
- Live app (Netlify): https://remarkable-twilight-8ce294.netlify.app/
- Repo (public): https://github.com/lavai-rg/morgue-drawer
- GitHub user: lavai-rg (commits are authored as lavai-rg <lavairantauglobal@gmail.com>)

## Decisions made
- Idea: subscriptions as morgue drawers (declare dead = cancel, resuscitate = keep, zombie = still charging).
- Languages: English primary, Indonesian second (EN | ID toggle). Currency: USD (en) / IDR (id) as default while the morgue is empty; after that the currency stays unless the user changes it.
- Cancellation help: offline templates only. No AI-written scripts.
- Tooling: Kiro CLI, local project, sub-agents ("bots") with separate folders.
- Stack: Vite, React, TypeScript, Vitest, fast-check. Static app, data in localStorage.
- Deploy: Netlify (dragged the `dist` folder). The GitHub Pages workflow was removed because GitHub Actions refused to run: "your account is locked due to a billing issue". Run #1 (failed) may still be listed under Actions.

## Current state (all done and pushed)
- App complete: drawers, toe tag, pulse, chalkboard, autopsy panel, certificate PNG, zombie flow, add form, paste import, JSON export/import, EN/ID, USD/IDR.
- 130 tests pass, typecheck and build pass. Real-browser checks (Edge headless) passed on the live site: demo data, keyboard open, autopsy, declare dead, certificate download, language switch, reload persistence, mobile 390px with no overflow, reduced motion, contrast >= 4.5:1.
- Docs in repo: `BLUEPRINT.md`, `docs/DEVPOST-DESCRIPTION.md`, `docs/VIDEO-SCRIPT.md`, `docs/screenshots/01..05`, this file.
- README has live demo link, features, deploy note, demo script, Indonesian section.

## Honest claims (important for Devpost and the video)
- Hooks in `.kiro/hooks/` are defined but did NOT fire during the build. Likely cause (unverified): the Kiro CLI session was opened in `C:\Users\spice`, not in the project folder. Do not claim hooks ran.
- Steering files were not auto-loaded either; every sub-agent was told to read them. Say that, not "Kiro loaded them".
- Cancellation steps are general and offline, not brand-specific.

## What is left (human tasks)
1. Record the demo video (2:45 to 3:00) following `docs/VIDEO-SCRIPT.md`. Run `npm test` first so the terminal shows "130 passed". Upload to YouTube (public, unless the rules allow unlisted).
2. Fill the Devpost form: category Costume Contest, tagline (options in the video script), description from `docs/DEVPOST-DESCRIPTION.md`, live URL, repo URL, video link, gallery images from `docs/screenshots` (suggested order: 02, 03, 04, 05, 01), "Built with" list, team members (max 3 people).
3. GitHub repo settings: Website = live URL; topics: kiroween, kiro, react, typescript, subscription-tracker. The repo description is already set.
4. Press Submit well before the deadline.

## Optional ideas (only if time allows)
- Add two screenshots to the README.
- Open Kiro CLI inside the project folder and check whether the hooks fire; only then mention them.
- Remove the old failed run from the Actions tab.

## Known small issues
- Escape in the autopsy panel closes only the panel; a second Escape closes the drawer (intended).
- Pasted amounts: "9,99" and "54.000" are accepted; a lone "1.234" for USD is rejected as ambiguous.
- The date inputs show a focus step without outline on Edge's own calendar button (browser UI).
- `:has()` is used for the full-row open drawer; very old browsers keep a single column.

## How to resume
1. `cd C:\Users\spice\morgue-drawer`, then `npm install` if `node_modules` is missing, then `npm test`.
2. If you use Kiro CLI again, start it from this folder so `.kiro` loads: `kiro-cli`.
3. Tell the agent: "Read docs/SESSION-NOTES.md, then help me with the remaining Devpost tasks."
4. To push changes: `git push` (credentials are stored in Git Credential Manager). If github.com times out, retry later or change network.

## Tips learned
- In Kiro CLI, multi-line paste may submit line by line. Use `/editor` (set `$env:EDITOR="notepad"` first) or Ctrl+J / Alt+Enter for newlines.
- Browser test scripts live outside the repo in `C:\Users\spice\AppData\Local\Temp\mdcheck\` (puppeteer-core + Edge). They are not needed to submit.
