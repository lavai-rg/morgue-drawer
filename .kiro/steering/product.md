---
inclusion: always
---

# Product: Morgue Drawer

A web app that turns subscriptions into drawers in a morgue. The user pulls a drawer, reads the toe tag (name, monthly cost, age, last used), then declares the subscription dead (cancel) or resuscitates it (keep).

- Hackathon: Kiroween 2026, **Costume Contest** category. The UI must be striking and still work.
- Primary language: **English**. Second language: **Indonesian**. Every user-facing string goes through `src/i18n`.
- Tone: dark and dry humor, never mean to the user. Clear labels beat clever labels.
- Privacy: no accounts, no bank access, all data stays in the browser (`localStorage`).
- Cancellation help is **offline templates** by category. Never claim brand-specific steps we cannot verify. Always show the disclaimer `autopsy.disclaimer`.
- Not legal or financial advice.

Out of scope: accounts, sync, push notifications, automatic cancellation, bank connections, AI-generated scripts.
