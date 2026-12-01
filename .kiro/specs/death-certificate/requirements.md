# Requirements: Death certificate

## User story
As a user, after declaring a subscription dead, I download a shareable certificate image.

## Acceptance criteria (EARS)
- WHEN a subscription is `deceased`, THE SYSTEM SHALL offer "Download certificate".
- WHEN the user downloads it, THE SYSTEM SHALL render a PNG with name, monthly cost, age at death, date of death, and yearly savings.
- THE SYSTEM SHALL render text in the active language and format money with the active currency.
- THE SYSTEM SHALL draw user text onto a canvas with `fillText` only (no HTML injection) and truncate names longer than 40 characters.
- THE SYSTEM SHALL not load external fonts or images.
