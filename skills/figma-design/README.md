# figma-design — maintainer notes

Workflow overlay for Figma design work and Figma ↔ code porting. It sits on top of the host Figma skills (`figma-use`, `figma-design-to-code`, `figma-generate-design`) and does not repeat their tool instructions.

## Dependencies

Figma's official skills are upstream and are not copied here:

```bash
npx skills add figma/mcp-server-guide --skill figma-use --skill figma-design-to-code --skill figma-generate-design
```

Or, in Claude Code: `claude plugin install figma@claude-plugins-official` (MCP server + skills).

## Origin

Generalised from an internal Figma design-to-code workflow: Explore/Lock modes, options before building, clean layer structure, and porting from measured values. Product-specific people, paths, fonts, mobile rules and device checks were removed.

## Files

| Path | Purpose |
| --- | --- |
| `SKILL.md` | Activation, modes, workflow, rules |
| `references/clean-build.md` | Layer structure, value and naming rules, gotchas |
| `scripts/lint-frame.js` | Read-only `use_figma` script: frame hygiene violations |
| `scripts/read-frame-spec.js` | Read-only `use_figma` script: measured values table for porting |
| `evals/*.md` | Manual behaviour evals |

Both scripts are pasted as the `code` of a `use_figma` call after setting the root id constant. Neither writes to the file.

## Validate

```bash
npx skills add . --list
```

## Review checklist

- Project facts in `SKILL.md` stay generic and do not name a specific product's paths.
- No Figma file keys, personal tokens or real client data.
- Keep `UNKNOWN` for shared Figma libraries, published variables and Code Connect mappings until the target project provides them.
