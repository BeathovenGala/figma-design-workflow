# figma-design-workflow

[![skills.sh](https://skills.sh/b/BeathovenGala/figma-design-workflow)](https://skills.sh/BeathovenGala/figma-design-workflow)

A portable agent skill for Figma design work and Figma ↔ code porting.

It covers the workflow around the Figma tools:

- **Explore and Lock modes** — options and new values are allowed while exploring; after a frame is approved, only existing tokens and components are used.
- **Options in words before frames** — 3–5 numbered options, the requester picks, then you build.
- **Clean build rules** — auto layout, no wrapper or hidden layers, integer values, semantic names, every UI state drawn.
- **Porting with measured values** — run a read-only spec script, map values to the app's tokens and components, use flex/grid layout, and verify with the app's checks.
- **Safety rules** — fake data only, no live accounts for captures, no secrets, and Figma writes only in the file the requester named.

It sits on top of Figma's official skills (`figma-use`, `figma-design-to-code`, `figma-generate-design`) and does not repeat how to drive the Figma tools.

## Install

Using the official [Vercel Labs `skills` CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add BeathovenGala/figma-design-workflow
```

Install Figma's official skills too:

```bash
npx skills add figma/mcp-server-guide \
  --skill figma-use \
  --skill figma-design-to-code \
  --skill figma-generate-design
```

Claude Code users can install the Figma plugin instead, which bundles the MCP server and those skills:

```bash
claude plugin install figma@claude-plugins-official
```

## Requirements

1. The Figma MCP server, connected and signed in to Figma.
2. Figma's official skills listed above.

## Repository layout

```text
skills/figma-design/
  SKILL.md                  Activation, modes, workflow and rules
  README.md                 Maintainer notes
  references/clean-build.md Layer structure, values, naming and gotchas
  scripts/lint-frame.js     Read-only frame hygiene check for use_figma
  scripts/read-frame-spec.js Read-only measured values table for porting
  evals/                    Manual behaviour evals
```

Both scripts are pasted as the `code` of a `use_figma` call after setting the root id constant. Neither writes to the Figma file.

## Origin

Adapted from an internal Figma design-to-code skill and generalised for any frontend project. Product-specific paths, people, fonts and rules were removed.

## License

[MIT](LICENSE)
