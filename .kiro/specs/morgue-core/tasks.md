# Tasks: Morgue core

- [x] S-1 Domain types, money, status machine, pulse (done in scaffold, with tests)
- [x] S-2 i18n dictionaries (en, id) and parity tests (done in scaffold)
- [ ] S-3 Deep validation of each subscription in `parseState` (types, ranges, dates, string lengths)
- [ ] S-4 `src/state/reducer.ts` with actions and tests (only allowed transitions change status)
- [ ] S-5 `parsePastedList` with tests for malformed lines, cycles, and currency
- [ ] S-6 Export and import JSON helpers (download file, read file) with size limit
- [ ] S-7 Derived selectors: monthly total, yearly total, saved per year, pulse per subscription
