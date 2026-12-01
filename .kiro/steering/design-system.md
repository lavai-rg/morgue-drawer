---
inclusion: always
---

# Design system

- Palette: dark steel background `#12161a`, panels `#1c2228`, text `#e6ecf1`, glow green `#9be3c1`, zombie red `#c25b5b`. Use the CSS variables in `src/styles.css`.
- Fonts: monospace for labels and tags, a thin serif for the death certificate.
- Drawer animation: CSS `transform` with 400-600 ms transitions.
- Accessibility (required):
  - Respect `prefers-reduced-motion`: replace drawer slide with a fade.
  - Every action reachable by keyboard, with visible focus.
  - Text contrast at least 4.5:1.
  - Status is never shown by color alone: always include text and an icon.
  - Buttons have accessible names that come from i18n.
- No external fonts, images, or scripts. The app must work offline.
- Escape all user text. Never use `dangerouslySetInnerHTML`.
