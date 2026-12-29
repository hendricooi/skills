---
name: layout-check
description: Check a web app or dashboard for overflowing, clipped or overlapping UI (cards, lists, panels, table rows) at common screen sizes using Playwright. Use after any CSS, layout or component change, or when the user asks whether anything overlaps or gets cut off.
---

# Layout check

Finds elements that spill outside their container or get clipped, and saves a screenshot for each screen size.

## Steps

1. **Dev server.** Check whether it's already running (default Vite URL `http://localhost:5173`). If not, start `npm run dev` in the background and wait until it's ready. Use the port the server actually reports.
2. **Run the check** from the project root:
   ```bash
   node ~/.claude/skills/layout-check/check-overflow.mjs
   ```
   Playwright is loaded from the project's `node_modules`. If it's missing (exit code `3`), ask before installing it with `npm i -D playwright && npx playwright install chromium`.
   Optional env vars:
   - `LAYOUT_URL`: page URL (default `http://localhost:5173`)
   - `LAYOUT_VIEWPORTS`: comma-separated sizes, e.g. `1920x1080,1366x768`
3. **Read the results.** The script prints each clipped element with its viewport, a CSS path, the clipping container and how many pixels overflow. Exit code `1` means issues were found; `2` means the page didn't load.
4. **Look at the screenshots** in `screenshots/layout-<width>x<height>.png` to confirm what the user actually sees.
5. **Report** a short list per viewport: which component is clipped, by how much, and the likely cause (fixed height, `overflow: hidden`, too much padding or gap, too many rows).
6. **When fixing**, prefer in this order:
   - Tighten spacing (padding, margin, gap) or font size inside the container.
   - Limit the rows rendered (e.g. top N items) instead of letting a list grow.
   - Use `min-height: 0` plus `flex: 1` on flex or grid children so they shrink instead of overflowing.
   - Make the list scroll (`overflow-y: auto`) only as a last resort.
   After a fix, re-run the check and confirm it passes at every viewport.

## Rules

- Don't hide overflow just to make the check pass. Content must stay visible.
- Keep the project's existing theme, colors and component styles.
- Don't add dependencies other than Playwright, and only with the user's OK.
