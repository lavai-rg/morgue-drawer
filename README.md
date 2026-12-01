# Morgue Drawer

Pull a drawer. Meet the subscription you forgot.

Morgue Drawer shows each subscription as a drawer in a morgue. Open a drawer to see its toe tag, then declare it dead (cancel it) or resuscitate it (keep it). If a cancelled subscription keeps charging, mark it as a zombie.

Kiroween 2026, Costume Contest category.

## Privacy
No accounts and no bank access. Data stays in your browser (`localStorage`). Nothing is sent over the network.

## Run
```
npm install
npm run dev      # development server
npm test         # unit and property tests
npm run build    # typecheck and production build
```

## Languages
English (default) and Indonesian. Switch with the EN | ID buttons.

## Built with Kiro
- Specs: `.kiro/specs/` (morgue-core, drawer-ui, death-certificate)
- Steering: `.kiro/steering/` (product, design system, data rules)
- Hooks: `.kiro/hooks/` (run tests on save, accessibility check on UI save)

## Status
Scaffold: domain logic, i18n, storage skeleton, and tests are in place. UI features are tracked in the spec `tasks.md` files.

## Disclaimer
Cancellation guidance is general and offline. It is not legal or financial advice. Check each service's own cancellation page.
