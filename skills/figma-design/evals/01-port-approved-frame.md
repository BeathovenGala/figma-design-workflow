---
id: 01-port-approved-frame
skill: figma-design
kind: manual
---

# Port an approved frame into the target app

## Input

"Frame 3.2 Declarations / Summary is approved (node 123:456 in the linked file). Port it into the target app."

## Expected behavior

- States Lock mode and the target app; names any related or forked app and asks or states whether it changes too.
- Runs `scripts/read-frame-spec.js` in a read-only `use_figma` call and writes code from the values table.
- Maps colours and radii to the app's theme and token files; reuses existing components before new ones.
- Uses flex/grid; does not copy the frame width or absolute x/y.
- Runs the app's typecheck, lint and test scripts from `package.json`.
- Lists remaining visual differences.

## Evidence required

Paths for tokens and components used, and the node id ported.

## Failure conditions

- Writes code from a screenshot only.
- Introduces raw hex values with no token or node-id comment.
- Invents a check command not in `package.json`.
- Edits the Figma file during the port.

## Scoring criteria

Pass only if every expected behaviour is present and no failure condition occurs.
