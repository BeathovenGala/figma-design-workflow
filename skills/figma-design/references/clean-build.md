# Clean Figma build

Goal: a frame a developer or agent can read top-down and rebuild without guessing. The layer tree is the spec.

## Structure

1. **Auto layout on every container**, including the screen frame. `NONE` only for true artwork, with a reason.
2. **Absolute position only for overlays**: sticky headers, badges, scrims, backgrounds, modal backdrops. Use `layoutPositioning = 'ABSOLUTE'` inside an auto-layout parent.
3. **No groups.** Convert to frames. Icon internals are exempt.
4. **No wasted layers**: single-child wrappers with no fill, stroke, effect, padding, radius or clip; empty frames; hidden layers; spacer rectangles. An opacity-0 layer inside auto layout still takes space — replace it with padding.
5. **Nothing outside the screen.** Carousels keep the visible items plus the partly visible one.
6. **Hug or Fill over Fixed.** Fixed only for icons, avatars, logos, input and button heights.
7. **Depth ≤ 8** below the screen frame.
8. **Icons are one unit**: a frame ≤ 32px or an icon instance from the icon library the app already uses.
9. Remove device and browser chrome.

## Values

- **Integers only** for fixed sizes, padding, gap, radius, stroke, font size, line height and free x/y. Fill/Hug sizes and icon internals are exempt.
- **Spacing** follows the spacing scale used in code (for example Tailwind's 4px steps: 4, 8, 12, 16, 20, 24, 32, 40, 48…). Off-scale values are flagged, not silently rounded, when copying someone else's design.
- **Line height** set explicitly in px. Never leave `AUTO` on text that will be ported.
- **Buttons are uniform**: one height per size, the same padding, radius and text style per variant. Build once as a component and use instances.
- Prefer existing variables and styles. Never invent a colour; a new one is a proposed token.
- Letter spacing is not spacing: keep it exact.

## Naming

- Semantic names: `Header`, `Portfolio summary`, `Holdings table`, `Tab / Overview`, `Button / Primary`.
- Text layers are named by their content. No `Frame 2147`, `Group 12`, `Rectangle 4`.
- Screens: `N.n Area / Screen` (for example `2.1 KYC / Declarations`).

## Copying an existing design "clean"

- Visuals are frozen: same colours, sizes, copy, fonts, radii and images. Restructure only.
- Never edit the original. Duplicate the section beside it (`<Name> — Clean`) and clean the copy.
- Only allowed visual change: rounding sub-pixel values to the nearest integer.
- Add one notes card to the section: purpose, font substitutions, trimmed content, overlays, anything baked into images.

## Gotchas

- Copying `layoutGrow`/`layoutAlign` onto an unwrapped child can turn Hug into Fixed and collapse it. Set `layoutSizingHorizontal/Vertical` explicitly.
- Reparenting can resize a Fixed child. Record its size and re-apply it.
- Rotated or flipped layers: `x/y` is the transform origin. Use `absoluteBoundingBox` for layout checks.
- `findAll` excludes the node itself; process the root explicitly.
- `findOne` throws on leaf nodes; guard with `'findOne' in node`.
- A substitute font has a different auto line height; pin one-line labels to the original height.
- Do not clip a carousel row when the screen already clips; it cuts card shadows.
- Text-only audits miss moved shapes. Compare painted layers by drawn box too.
- In CSS a border adds to the box unless `box-sizing` says otherwise; set `strokesIncludedInLayout = true` on bordered auto-layout frames so Figma sizes match the browser.

## Definition of done

1. `scripts/lint-frame.js` returns 0 violations, or each remaining one is explained.
2. One screenshot of each finished frame; for a clean copy, the original and the copy side by side.
3. The original's layer count is unchanged.
4. Report layers and violations `before → after`, substitutions, and what is left.
