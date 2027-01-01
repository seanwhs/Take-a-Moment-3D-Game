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
Turns can nest (a turn's choice may carry its own `then`). Optional `then.stage` (1-5) lights the wall
to that scam step while the conversation runs — use it when the scam visibly advances mid-call
(examples: `36-insurance-policy.json`, `48-approval-flood.json`).

### Conventions this collection follows (67 rooms as of v2.7)

- Genuine messages use `"reach": 0` and an empty `flags` list — the room stays calm for them.
- `order` may be fractional (`7.5`), so a new scenario can be slotted between two existing ones
  without renumbering. The menu lists scenarios in this order.
- `chapter` must be a real chapter id from the book (they appear in `src/generated/library.json`
  after the first content build, or in the book's converted headings: e.g. `anatomy-of-a-scam`,
  `the-verify-routine`, `new-frontiers-scams-in-the-age-of-ai`). Leave it out if there is no match.
- Flag labels link to The Scam Dictionary automatically when the wording matches
  (`Urgency`, `Asks for money`, `Link you don’t know`, `Frightening`, `Impersonation`…).
  Exact or close labels are best; anything unmatched simply stays a plain chip.
- Channels decide the cleanup steps shown after the result: SMS, Email, WhatsApp / chat,
  Phone call, Marketplace, QR / web, or default (chat). Match the scenario to a real inbox.
- Keep the voice: short sentences, no jargon, no blame, all amounts in S$ and clearly pretend.

### Play it

The game's arrival sound matches the device (buzz, ring, ping) — a scene never needs an audio field.
If a new scenario should be reachable from the dictionary, add its id to the entry's `try` list in
`src/lib/glossary.ts` (one edit per entry, no migration needed).
