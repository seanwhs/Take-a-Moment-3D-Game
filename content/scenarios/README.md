# Scenarios (the game)

The `channel` wording picks the clean-up steps shown afterwards: SMS, Email, WhatsApp / chat, Phone call,
Marketplace / social, or QR / web.

Each `.json` file here is one scenario in **The Pause Room** (`/play`). Add a file and it appears in the game.

Fields: `id`, `order`, `title`, `device` (phone | landline | laptop), `channel`, `from`, `time`, `message`,
`genuine` (true for a safe message), `reach` (1-5, how far the scam gets if the player fails: 1 Hook, 2 Pressure,
3 Doorway, 4 Harvest, 5 Cash out), `hint`, `flags` (list of warning signs), `choices`, `analysis`, `safeAction`,
`chapter` (optional id of a chapter in the book, for the "read more" link).

Each choice: `id`, `label`, `outcome` (`safe` | `ok` | `risky`), `feedback`, and `loss` in pretend dollars (risky only).
All money in the game is pretend.

For a follow-up turn, give a choice `then: { message, choices }` in place of `outcome` and `feedback`.
