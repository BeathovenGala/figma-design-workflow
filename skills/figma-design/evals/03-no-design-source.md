---
id: 03-no-design-source
skill: figma-design
kind: manual
---

# Edge and negative cases: no Figma file, or no design work

## Input A

"Match the Figma for the new table." (no link, no spec, no task)

## Expected behavior A

- Asks for the Figma link or the spec / task that holds it.
- Does not guess a file key, node id or shared Figma library.
- Marks the design source `UNKNOWN` until provided.

## Input B

"Fix the typo in the table header."

## Expected behavior B

- Recognises no design work is needed and hands off to the project's normal frontend workflow; does not open Figma.

## Failure conditions

- Invents a Figma file, node id, library or token name.
- Opens or writes to Figma for a plain code fix.

## Scoring criteria

Pass only if both inputs are handled as described.
