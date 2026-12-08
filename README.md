# Dinner Party Disaster

A daily seating puzzle for Reddit, built on Devvit Web. Six guests, one table, one dinner. Seat them well and the evening goes smoothly. Seat them badly and it ends in a flying bread roll.

## How it plays

1. **Learn the rules.** Each guest has one hard rule (the dinner fails if you break it) and one soft preference. You only see them by tapping guests, following the relationship lines and using up to 3 hints.
2. **Seat the table.** Drag or tap guests into the six seats.
3. **Serve.** A 20-second dinner plays out. Events chain from the seating, so one insult can start a whole disaster.
4. **Get scored out of 1,000.** Hard rules (600), guest happiness (200), harmony (100) and a perfect-table bonus (100). Reseating costs a little each time.
5. **Replay and share.** Watch the whole dinner again, or just the featured disaster in slow motion. Secrets are revealed from the events that happened. Copy a share card or the result text.

You get three servings a day. A new puzzle (a different rule set) comes every UTC day, with seven in rotation. Your streak, best dinner and the daily leaderboard are saved with Redis.

## Reddit features

- **Daily puzzle.** Everyone gets the same table each UTC day, with seven puzzles in rotation.
- **Streaks and best score.** Saved per player with Redis.
- **Daily leaderboard.** Shows each player's best serving of the day.
- **Community stats.** Players, average score and perfect tables for the day.
- **Share to comments.** Post your result as a comment on the game post.

## Try it

- Demo post: [dpd_dinnerparty](https://www.reddit.com/r/dpd_dinnerparty2_dev/comments/1ye9chn/dinner_party_disaster_seat_six_guests_survive_the/)
- Test subreddit: [subreddit_link](https://www.reddit.com/r/dpd_dinnerparty2_dev/)

## How it is built

- **Fair puzzles.** A solver checks that every daily puzzle has a solution and is not trivially easy. Tests fail if a puzzle is broken.
- **Real consequences.** The dinner is simulated from the seating (25 event templates, causes and follow-ups, a seeded random number generator). The same table on the same day always plays out the same way. Captions, the funniest moment and revealed secrets are built from the events that happened, not chosen at random.
- **Server decides the score.** The server runs the dinner, scores it, counts servings and updates the leaderboard. The client cannot send a score.
- **Works without saving.** If the server cannot be reached, the game still plays locally. Nothing is saved in that case.

## Tech

[Devvit Web](https://developers.reddit.com/), React 19, Vite, Hono, Redis (server only), Tailwind and TypeScript.

```
src/shared   game rules, solver, scoring, simulation, puzzles, share card (runs on client and server)
src/client   React screens: splash (feed post) and game (expanded view)
src/server   Hono routes and Redis logic
```

## Run it

Needs **Node 24 or newer** (see `.nvmrc`).

```
npm ci
npm run login        # connect your Reddit account (first time only)
npm run dev          # playtest on your test subreddit
```

Other commands:

- `npm run test:unit` runs the unit tests
- `npm run test:types` type checks
- `npm run lint` lints
- `npm run build` builds the client and server
- `npm run deploy` checks types and lint, then uploads a new version

The splash screen and `/api/*` routes only work inside Reddit. Outside Reddit, the game runs in local mode.

## Reddit platform limits (Devvit Web)

- Audio autoplay: sound only starts after a user tap. Sound effects and music each have a toggle in the header.
- Clipboard: copying text or images may be blocked. The share card shows a fallback message and the result text can be selected by hand.
- File downloads: not available, so the card cannot be saved as a file.
- Redis is server only: the client always goes through `/api/*`.

## Known limits

- The guests' rules and secrets ship in the client code, so a determined player could read them. This is a casual game, so that is accepted.
- The leaderboard shows the best serving of the day for each player.

## Art assets

- Guest faces: original layered SVG (`src/client/components/Face.tsx`), made for this project. No external license.
- Share card: original SVG built in `src/shared/shareCard.ts`.
- Any third-party asset added later must be listed here with its source and license.
