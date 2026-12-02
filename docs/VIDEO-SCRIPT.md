# Demo video: shot list and narration

Target length: **2:45 to 3:00**. Language: English (add Indonesian subtitles later if you want).
Check the Devpost page for the exact length limit and the allowed platforms (YouTube or Vimeo, public). The rules page could not be read when this was written.

## Before you record (10 minutes)
- [ ] Use a **fresh browser profile or a private window**, so the morgue starts empty. If you use a normal window, open DevTools, Application, Storage, "Clear site data".
- [ ] Open https://remarkable-twilight-8ce294.netlify.app/ once to be sure it loads. Language must be **EN**, currency **USD**.
- [ ] Window 1280x720 or 1920x1080, browser zoom 110 to 125 percent so text is readable.
- [ ] Close notifications and other tabs. Turn on Do Not Disturb.
- [ ] Prepare this text in Notepad, to paste later:
  ```
  Foo Music, 4.99
  Bar Cloud, 120, yearly
  Broken line without amount
  ```
- [ ] Open a second window with the GitHub repo (`https://github.com/lavai-rg/morgue-drawer`) at the `.kiro/specs` folder, and a terminal in the project folder with the last `npm test` output visible (run `npm test` just before recording).
- [ ] Tools: Windows Game Bar (Win+G), OBS Studio, or Clipchamp. Record the microphone at the same time. Do a 10-second test first.
- [ ] Export 1080p. Upload to YouTube as public (or unlisted if the rules allow it) and paste the link into Devpost.

## Shot list

| Time | On screen | What you do | Narration (read this) |
|---|---|---|---|
| 0:00 | Title and empty morgue | Show the page, slowly | "Most of us pay for subscriptions we forgot about. This is Morgue Drawer, where every forgotten subscription lies in its own drawer." |
| 0:12 | Empty state | Click **Load demo data** | "I'll load six sample subscriptions. Everything stays in the browser. No account, no bank login." |
| 0:22 | Grid of drawers, chalkboard | Point at the chalkboard | "The chalkboard shows what I spend per month and per year." |
| 0:32 | One drawer opens | Press **Tab** to a drawer, press **Enter** | "Drawers work with the keyboard. Opening one shows the toe tag: the cost, the age, and when I last used it." |
| 0:45 | Pulse line | Open the drawer whose pulse line is flat (the one never used or used long ago), then one with a strong pulse | "The pulse line shows how alive a subscription is. A flat line means I stopped using it." |
| 1:00 | Autopsy panel | Click **Autopsy** | "The autopsy gives a cancellation checklist and a message I can copy. It is general guidance, and it says so, because we can't verify each brand's steps." |
| 1:15 | Copy and Escape | Click **Copy**, then press **Escape** once, then again | "One Escape closes the autopsy. A second closes the drawer." |
| 1:25 | Declare dead | Open a drawer, click **Declare dead** | "Declaring it dead means I cancelled it. The chalkboard now shows how much I save per year." |
| 1:40 | Certificate | Open the dead drawer, click **Download certificate**, then show the PNG | "Every dead subscription gets a Certificate of Death with a cause of death." |
| 1:55 | Zombie | Open the dead drawer, click **Still charging?** | "If a cancelled subscription keeps charging me, it comes back as a zombie." |
| 2:08 | Paste import | Scroll to **Paste a list**, paste the prepared text, click **Import list** | "I can also paste a list. Two lines are added, and the bad line is reported by number." |
| 2:20 | Language switch | Click **ID** | "The app works in English and Indonesian. The currency stays the same, so my totals don't disappear." |
| 2:30 | Kiro: specs | Switch to the GitHub `.kiro/specs` page, then open `tasks.md` | "I built this spec-first with Kiro. Three specs, with requirements, design and tasks, and three steering files for tone, design and data rules." |
| 2:40 | Kiro: agents and tests | Show the terminal with `npm test` output (130 passed) | "A foundation agent built the logic. Then three agents worked in parallel on separate folders. 130 unit and property tests check the rules, and I ran the real build in a browser to find bugs." |
| 2:52 | Closing card | Show the live URL and repo URL | "Morgue Drawer. Pull a drawer, meet the subscription you forgot." |

## Tips
- Read the narration once out loud before recording. Speak slowly. Cut dead air in the edit.
- If a click fails on camera, stop, say nothing, and re-record that part. Trim in Clipchamp.
- Zoom (Win + plus) into the toe tag and the certificate for a few seconds.
- Do not show your email, tokens, or the Netlify dashboard.
- Keep the Kiro part short. Judges score both the idea and how Kiro was used.

## What to claim, and what not to claim
Safe to say:
- Specs, steering files and sub-agents were used to build it. Every agent was told to read the steering files.
- 130 tests pass, including property-based tests.
- The app was checked in a real browser (keyboard, reduced motion, contrast, certificate download, the live site).

Do **not** say:
- "Hooks run tests on every save." The hook files exist in `.kiro/hooks`, but they did not fire during this build, because the project sits in a subfolder of the workspace the Kiro session was opened in.
- "Kiro loaded the steering files automatically." Same reason. We pointed the agents at the files explicitly.
- Anything about AI-written cancellation messages. They are offline templates.

## Taglines (Devpost tagline field, short)
1. Pull a drawer. Meet the subscription you forgot. (49 characters)
2. Subscriptions, laid to rest. (29 characters)
3. A morgue for the subscriptions you forgot. (43 characters)

## Devpost form checklist
- [ ] Project name: Morgue Drawer
- [ ] Category: Costume Contest
- [ ] Tagline: pick one above
- [ ] Description: paste from `docs/DEVPOST-DESCRIPTION.md`
- [ ] Try it out links: live URL and GitHub URL
- [ ] Video link
- [ ] Built with: React, TypeScript, Vite, Vitest, fast-check, Netlify, Kiro
- [ ] Team members added (max 3 people)
- [ ] Image gallery: screenshot of the open drawer, the autopsy panel, and the certificate (files can be generated by `C:\Users\spice\AppData\Local\Temp\mdcheck\shots\`)
- [ ] Submit **before 4 Dec 2026, 14:00 Pacific Time** (that is 05:00 WIB on 5 Dec). Submit early.
