# Design: Drawer UI

## Components (`src/ui/`)
- `MorgueRoom`: grid of `Drawer`, plus `Chalkboard` and the add button.
- `Drawer`: front panel (name, status badge) and open state (ToeTag, PulseMeter, actions).
- `ToeTag`: name, monthly cost, age, last used. All text via i18n.
- `PulseMeter`: SVG EKG line. Flat when pulse is 0. Has a text alternative.
- `Chalkboard`: monthly, yearly, saved.
- `AutopsyPanel` (`src/features/autopsy/`): steps checklist, copyable message, disclaimer.
- `AddBodyForm` and `PasteImport` (`src/features/import/`).

## Notes
- Open/close state is local UI state; subscription data comes from the reducer.
- Templates by category live in `src/features/autopsy/templates.ts`, keyed by category and language. Categories: streaming, cloud, fitness, software, other. Detect category by a small keyword list; fall back to `other`.
- No images. Use CSS and inline SVG only.
