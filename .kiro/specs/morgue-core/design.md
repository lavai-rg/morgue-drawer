# Design: Morgue core

## Modules
- `src/domain/`: types, `money.ts`, `status.ts`, `pulse.ts`. Pure functions, no I/O.
- `src/storage/storage.ts`: `defaultState`, `parseState`, `serializeState`, `loadState`, `saveState`.
- `src/features/import/`: `parsePastedList(text, defaultCurrency)` returns `{ valid: Subscription[]; errors: { line: number; reason: string }[] }`.
- `src/state/reducer.ts`: `AppState` reducer with actions `add`, `addMany`, `status`, `toggleStep`, `setLanguage`, `setCurrency`, `import`.

## Key decisions
- Reducer only. No state library.
- Status changes always go through `transition()`; the reducer never sets `status` directly.
- Money is integer minor units. Display uses `Intl.NumberFormat`.
- Storage is versioned (`version: 1`). Future migrations switch on `version`.

## Testing
- Property tests (fast-check) for money, pulse, status, round-trip import/export.
- Unit tests for pasted-list parsing, including malformed lines.
