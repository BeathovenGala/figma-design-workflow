---
name: figma-design
description: Runs Figma design work for frontend apps — exploring options, building clean frames, syncing code into Figma, and porting approved frames into frontend code with measured values. Use when a task includes a figma.com link, asks to design, mock up, rework or review a product screen or component, or asks to implement, port or check a Figma frame in the codebase.
---

# figma-design

How product teams design in Figma and move work between Figma and code.

This skill is the workflow overlay. It does not teach the Figma tools. Load Figma's own skills for that (`figma-use` before any `use_figma` write, `figma-design-to-code` before `get_design_context`, `figma-generate-design` for code → Figma).

## Requirements

1. The Figma MCP server, connected and signed in to Figma.
2. Figma's official skills. If they are not installed, install them before any Figma call:

   ```bash
   npx skills add figma/mcp-server-guide \
     --skill figma-use \
     --skill figma-design-to-code \
     --skill figma-generate-design
   ```

   Claude Code users can install the Figma plugin instead, which bundles the MCP server and these skills: `claude plugin install figma@claude-plugins-official`.

If the Figma MCP server or these skills are missing, say so and stop. Do not guess the Plugin API.

## When to use

- A figma.com link appears in a task.
- Designing or reworking a screen, flow, modal or component ("give me options").
- Mirroring a built screen into Figma ("as built").
- Porting an approved frame into code, or checking a port against its frame.
- Reviewing a Figma frame for structure before a developer builds it.

## When NOT to use

- Pure code changes with no design source — use the project's normal frontend workflow.
- FigJam flowcharts and architecture diagrams — use a diagram skill.
- Shaders, Figma plugins, Slides — use the host Figma skills directly.
- Brand, marketing or landing-page visuals with no product UI.

## Project facts to confirm before starting

Read the target repo; do not assume its conventions.

| What to find | Where to look |
| --- | --- |
| Where design sources live (spec, task ticket or linked file) | Repo docs, task tracker, `specs/` or `docs/` |
| Frontend rules and conventions | Project rules, contributor docs, existing components |
| Design tokens (colour, radius, spacing, typography) | Theme files, CSS variables, Tailwind config or design-token package |
| Shared UI primitives | The app's component library and `components/ui` or equivalent |
| Existing design-derived values | Comments in components ported from earlier frames |
| App checks | `package.json` scripts: typecheck, lint, test, build |
| Related apps or brands that share components | Monorepo layout or project docs |

`UNKNOWN`: a shared Figma library, published Figma variables, or Code Connect mappings. Ask for the file before assuming any exist. Never invent a file key, node id or token name.

## Two modes

Say which mode a frame is in at the top of every update.

| | **Explore** | **Lock** |
| --- | --- | --- |
| When | Options, first builds | After the requester approves a named frame |
| Values | New values allowed; list each one as a **proposed token** | Only existing tokens; kept proposals become real tokens first |
| Components | Use, change or ignore | Existing components and shared primitives where they fit |
| Accuracy | Rough is fine | Measured values table and a visual check |

Only the requester moves a frame from Explore to Lock. Silence is not approval.

## Workflow

### 1. Read first

1. The spec or task: acceptance criteria, Figma link, decisions already made.
2. The target app: route, existing components, theme and token files.
3. Sibling screens in the same app. Reuse their patterns before inventing new ones.
4. If the project has related or forked apps, name them and say whether they also change.

### 2. Options in words (Explore)

- Give 3–5 numbered options: layout, what is on it, what it borrows from.
- At least one option breaks a default on purpose, and says which.
- The requester picks before anything is built. Words are cheaper than frames.

### 3. Build in Figma

- `create_session` first. Search the file's design system before drawing anything.
- **Never edit** frames another person or session built. Duplicate and work on the copy.
- One section per iteration (`Iteration N`). Frames named `N.n Area / Screen`.
- Draw every state the UI can reach: empty, loading, filled, error, success, and each modal or drawer it opens. List what is missing instead of calling it done.
- Use realistic but fake data. **No real client names, account numbers, balances, identity numbers or personal documents** in any frame or screenshot.
- Follow `references/clean-build.md` and run `scripts/lint-frame.js` on every frame you built or changed. Report `violations before → after`; explain each one left.

### 4. Review

- Hand over a numbered list: frame, node id, what to look at.
- Figma comments are not visible to the tools. Ask the requester to paste them.
- Collect all notes for a round before changing anything.

### 5. Code → Figma ("as built")

- Read the route, its components and the app's tokens first.
- One frame per state that matters (`N.0a`, `N.0b`).
- Prefer building from design-system components over pasting a screenshot. Delete any screenshot used as a reference.

### 6. Figma → code (Lock only)

1. Record the approved frame ids in the spec's Decisions section.
2. Run `scripts/read-frame-spec.js` in a read-only `use_figma` call. Write code from the table it returns, not from a screenshot.
3. One `get_screenshot` (max dimension ~480) to see the frame. `get_design_context` only for one complex frame; treat its output as a reference to adapt, not code to paste.
4. Map every value to an existing token or utility class. A value with no token: add it to the app's theme with a comment naming the Figma node id, or flag it. Never scatter raw hex values.
5. Use flex/grid layout. Never copy absolute x/y or the frame width. Check the result at mobile and desktop widths.
6. Reuse shared primitives and the app's existing components before writing new ones.
7. Copy text exactly as approved. Keep internationalisation: new strings go through the app's locale files when the screen already uses them.
8. Run the app's checks from `package.json`: typecheck, lint and test.
9. Compare the running screen with the frame and list every difference that remains.

## Rules

- Evidence over memory. Every token, component or file claim names a path or node id.
- Local work stays offline. Do not log in to live environments or use live accounts to capture "as built" screens without explicit permission.
- No secrets, access tokens or Figma personal tokens in frames, notes or skill output.
- Figma writes only in the file the requester named. Ask before creating new files.
- Do not change app code during a design round, or Figma during a port.

## Output format

1. Mode (Explore or Lock) and target app
2. Figma file, page, section and node ids touched
3. Frames built or changed, with lint `before → after`
4. Tokens used, proposed, or missing
5. Checks run (for ports) and remaining differences
6. UNKNOWNs and questions

## References

- `references/clean-build.md` — layer structure, values, naming, gotchas
- `scripts/lint-frame.js` — read-only frame hygiene check
- `scripts/read-frame-spec.js` — read-only measured values table for porting
