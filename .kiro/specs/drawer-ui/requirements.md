# Requirements: Drawer UI

## User stories
1. As a user, I see my subscriptions as a grid of morgue drawers.
2. As a user, I pull a drawer to see its toe tag, pulse line, and actions.
3. As a user, I see a chalkboard with monthly spend, yearly spend, and yearly savings.
4. As a user, I open an autopsy panel with cancellation steps and a message I can copy.
5. As a user, I switch between English and Indonesian at any time.

## Acceptance criteria (EARS)
- WHEN a drawer is activated by click, Enter, or Space, THE SYSTEM SHALL open it and move focus to its first action.
- WHEN `prefers-reduced-motion` is set, THE SYSTEM SHALL replace the slide animation with a fade.
- THE SYSTEM SHALL show status with text and an icon in addition to color.
- WHEN a subscription is a zombie, THE SYSTEM SHALL show a distinct zombie style and the label `status.zombie`.
- WHEN the user opens the autopsy panel, THE SYSTEM SHALL show offline template steps for the category and the disclaimer `autopsy.disclaimer`.
- WHEN the user switches language, THE SYSTEM SHALL update every visible string and number format without reload.
- WHEN there are no subscriptions, THE SYSTEM SHALL show the empty state with a single add action.
