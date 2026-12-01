# Requirements: Morgue core (data, state, storage)

## User stories
1. As a user, I add a subscription with name, amount, cycle, start date and optional last-used date, so I can see it as a drawer.
2. As a user, I paste a list of subscriptions (one per line) so I can add many at once.
3. As a user, I declare a subscription dead, resuscitate it, or report it as a zombie, so its status reflects reality.
4. As a user, I see total monthly spend, yearly spend, and yearly savings.
5. As a user, my data persists in my browser and I can export and import it as JSON.

## Acceptance criteria (EARS)
- WHEN the user submits a valid form, THE SYSTEM SHALL add a subscription with status `alive` and an integer amount in the smallest currency unit.
- WHEN the user submits an empty name or a non-positive amount, THE SYSTEM SHALL reject it and show a localized error.
- WHEN the user pastes text, THE SYSTEM SHALL parse each line as `name, amount[, cycle]`, add valid lines, and report invalid lines by number.
- WHEN a status action is not allowed from the current status, THE SYSTEM SHALL ignore it and leave state unchanged.
- WHEN the user declares a subscription dead, THE SYSTEM SHALL set `declaredDeadAt` and include it in `savedPerYear`.
- WHEN the user exports data, THE SYSTEM SHALL produce JSON that imports back to an equal state.
- WHEN imported JSON is invalid, larger than 1 MB, or has an unknown version, THE SYSTEM SHALL reject it and keep current data.
- THE SYSTEM SHALL keep all data in the browser and send nothing over the network.
