# Echo Engine

Purpose: the world remembers what the player did and lets them notice on their own. Code: `js/echo.js`. Lines: `ECHOES` in `js/story.js`.

- **Record.** `act(action, place)` logs notable actions with the in-game time.
- **Choose.** A line is drawn from what the log supports: true 40, bent 25, false 20, early 15 (weights, renormalised when a pool is empty). The first echo is always true. No line plays twice on its own.
- **Deliver.** Never sooner than 80 in-game minutes after the action, and only near a powered set or at the helm, with several minutes between echoes.
- **Leak.** The log also feeds the Skerry North book, the Station 5 log, the start-up tape and the 19.96 frequency.
- **Never acknowledge.** If the player later fulfils an early line, nothing marks it.

To add a line: `{ v: voice, on: 'action' or 'action:place', k: 'true' | 'bent', t: text }`. False lines take no trigger. Early lines take `un`, the thing not yet done.
