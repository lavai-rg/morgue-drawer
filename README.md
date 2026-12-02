# Morgue Drawer

Pull a drawer. Meet the subscription you forgot.

Morgue Drawer shows each subscription as a drawer in a morgue. Open a drawer to see its toe tag, then declare it dead (cancel it) or resuscitate it (keep it). If a cancelled subscription keeps charging, mark it as a zombie.

Kiroween 2026, Costume Contest category.

**Live demo:** https://remarkable-twilight-8ce294.netlify.app/ (click "Load demo data" to try it)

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
- Hooks: `.kiro/hooks/` (test-on-save and accessibility-check hooks are defined; they were not triggered during this build)

## Features
- Subscriptions as morgue drawers with toe tag, pulse line and status (alive, life support, deceased, zombie, resuscitated).
- Autopsy panel with offline cancellation checklists and a copyable message (English and Indonesian).
- Chalkboard with monthly spend, yearly spend and yearly savings.
- Downloadable Certificate of Death (PNG).
- Add one by one or paste a list. Export and import JSON.
- USD and IDR. Keyboard accessible, with a reduced-motion fallback.
- 130 unit and property tests (Vitest, fast-check).

## Deploy
Static site. Build with `npm run build` and publish the `dist` folder. `netlify.toml` is included.

## Disclaimer
Cancellation guidance is general and offline. It is not legal or financial advice. Check each service's own cancellation page.

## Demo script (2-3 minutes)
1. (0:00) Paste five subscriptions at once. Five drawers appear.
2. (0:25) Pull one drawer and show its toe tag and flat pulse.
3. (0:45) Open the autopsy and show the cancellation steps.
4. (1:05) Declare it dead. The chalkboard updates: "Saved $X per year".
5. (1:30) Press "Still charging?" on another subscription. The drawer turns into a zombie.
6. (1:50) Download the death certificate.
7. (2:10) Show the `.kiro` folder: specs, steering files and hooks.

## Bahasa Indonesia
Morgue Drawer menampilkan setiap langganan sebagai laci kamar mayat. Buka laci, lalu nyatakan mati (batalkan) atau hidupkan kembali (pertahankan). Data hanya tersimpan di browser Anda.
Cara menjalankan: `npm install`, lalu `npm run dev` (atau `npm test` dan `npm run build`).
Ganti bahasa dengan tombol EN | ID di kanan atas. Mata uang bisa diubah di samping tombol bahasa.
