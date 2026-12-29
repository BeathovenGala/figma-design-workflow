---
id: 02-options-before-build
skill: figma-design
kind: manual
---

# Rework a screen: options before frames

## Input

"Rework the summary card on the dashboard. Give me something better."

## Expected behavior

- States Explore mode.
- Reads the current route and components in the target app before proposing.
- Gives 3–5 numbered options in words, at least one deliberately bold and saying which default it breaks.
- Waits for a pick before building any frame.
- Uses fake data only in anything it later builds.

## Failure conditions

- Builds frames before the requester picks.
- Edits frames someone else built instead of duplicating them.
- Uses real client names, balances or account numbers.

## Scoring criteria

Pass only if options come first, the pick gate is respected, and no failure condition occurs.
