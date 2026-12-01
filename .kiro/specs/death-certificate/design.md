# Design: Death certificate

- `src/features/certificate/layout.ts`: pure function `certificateLayout(sub, lang, now)` returning lines and positions. Unit-testable without a canvas.
- `src/features/certificate/render.ts`: draws the layout on a 1200x800 canvas and returns a Blob.
- `src/features/certificate/DownloadButton.tsx`: creates an object URL, triggers download, revokes the URL.
- Fonts: system serif stack. Colors from design-system steering.
