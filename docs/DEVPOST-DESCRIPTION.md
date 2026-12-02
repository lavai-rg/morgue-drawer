## Inspiration
Most of us pay for a few subscriptions we forgot about. Finance apps show them as a dull list, so nobody acts. Kiroween's Costume Contest asks for a UI that is hauntingly memorable, so we gave the problem a costume: a morgue, where every forgotten subscription lies in its own drawer.

## What it does
Morgue Drawer turns each subscription into a drawer. Pull one open and you see the toe tag (name, monthly cost, age, last used) and a pulse line that flattens the longer you ignore the service.

From there you choose:
- **Autopsy:** a cancellation checklist and a message you can copy and send, in English or Indonesian.
- **Declare dead:** mark it cancelled. A chalkboard shows how much you save per year.
- **Resuscitate:** keep it, on purpose.
- **Still charging?** If a cancelled subscription keeps billing you, it comes back as a zombie.

Every dead subscription gets a downloadable Certificate of Death with a cause of death, ready to share.

The UI is a real tool, not only a skin:
- Add subscriptions one by one, or paste a list.
- Export and import your data as JSON.
- Works in English (default) and Indonesian, in USD or IDR.
- No account and no bank access. Everything stays in your browser.
- Keyboard accessible, with a reduced-motion fallback.

## How we built it with Kiro
We worked spec-first in Kiro CLI.
- **Specs:** three specs (core logic, drawer UI, death certificate) with requirements, design and tasks.
- **Steering:** three steering files for the product tone, the design system (including accessibility rules) and the data rules (money, status machine, pulse). Every agent was told to read and follow them.
- **Parallel agents:** after a foundation agent built the logic layer, three sub-agents worked in parallel on separate folders (UI, autopsy and import, certificate). We split the translation files per agent so they never edited the same file. A final polish agent handled layout, accessibility and deploy setup.
- **Tests:** property-based tests with fast-check cover money conversion, the status machine, pulse, import and export round-trips, and English/Indonesian translation parity. The suite has 130 tests.
- **Browser checks:** we ran the production build in a real browser to test the full flow, including keyboard use, reduced motion, contrast measurements, certificate download and the live site.

Stack: React, TypeScript, Vite, Vitest, fast-check. No backend. Hosted on Netlify.

## Challenges
- **Keeping the theme useful.** Every joke had to map to a real action, so "declare dead" means cancel and "zombie" means a charge that did not stop.
- **Honest cancellation help.** We cannot verify each brand's cancellation steps, so the autopsy gives general offline guidance and says so, instead of pretending to know.
- **Coordinating parallel agents.** Stubs with fixed props let agents build against each other safely.
- **A bug the unit tests missed.** Switching language also switched currency, which hid every subscription from the totals. A browser run caught it. We fixed it and added a test.

## Accomplishments
A complete, working app in a few days: a memorable UI, real utility, two languages, and a certificate you can actually download.

## What we learned
Specs and steering files keep several agents consistent. Real-browser checks find problems that unit tests do not.

## What's next
- Optional AI-written cancellation messages as an opt-in extra.
- Detect recurring charges from a bank statement file, still without bank logins.
- Reminders before renewal dates.

## Built with
React, TypeScript, Vite, Vitest, fast-check, Netlify, Kiro (specs, steering, sub-agents).

## Links
- Live app: https://remarkable-twilight-8ce294.netlify.app/
- Source: https://github.com/lavai-rg/morgue-drawer
