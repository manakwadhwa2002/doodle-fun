# Doodle Fun

Static site of original mini-games. Agents and skills live one level up in `../.claude/` and are generic; project facts live here.
Audience: adults. Dry, satirical humour about work, money, technology and ageing; nothing sexual, no gore, no real people or brands.
Never name, credit or imitate another games site anywhere in this repo.

## Project facts
| Fact | Value |
|---|---|
| Public URL | https://manakwadhwa2002.github.io/doodle-fun/ (base path `/doodle-fun/`; relative URLs only) |
| Commands | `npm test` · `npm run build` · `npm run e2e` (needs system Chrome; run unsandboxed) |
| Busy machine | `sh tools/check.sh` (or with `ONLY=<slug>`): waits for low load, one browser run at a time, keeps the Mac awake |
| One game | `ONLY=<slug> npm run build && ONLY=<slug> npm run e2e` uses `dist-<slug>/` |
| Game list | `src/shared/games.js`; `ready: true` publishes a game |
| Shared code | `src/shared/`: `shell.js` (mount, board, animate, finish), `art.js`, `audio.js`, `rng.js`, `ads.js`, `style.css` |
| A game | `src/games/<slug>/`: `logic.js` (pure), `main.js`, `art.js`, `thumb.js` (`thumb(ctx, w, h)` for the home page) |
| Its tests | `test/<slug>.test.js`, and `test/play/<slug>.mjs` (`pointer(page, shot)`, `keyboard(page, shot)`: play to the result dialog) |
| Specs | `docs/games/<slug>.md` |
| Screenshots | `shots/` (ignored); tile them with `python3 tools/sheet.py out.png a.png b.png` |
| Ads | `src/shared/ads.js` `ADS`: real AdSense units show only on the live site and only once `slots` has their numeric IDs; otherwise each slot promotes another of our games. Slots are in `tools/build.mjs`, sizes in `style.css` |
| Deploy | commit and push `main`, then `npm run build && npm run deploy` (pushes `dist/` to `gh-pages`) |

`half-slice` is the reference for quality, structure and tone.

## Traps
- Canvas is a fixed logical size (usually 720 x 720). A resize clears it, so redraw from a ResizeObserver.
- No `ctx.filter`: missing in some Safari versions. Use gradients, stacked strokes or `shadowBlur`.
- `grain()` reads pixels; call it only while building cached layers.
- Text the player must read goes in HTML, or at 36+ logical px on the canvas (the board is about 296 px wide on small phones).
- `shade()` takes 6-digit hex or `rgb()`, not `#fff`.
- `animate()` pauses while the how-to is open. Closing the result dialog in any way runs `onReplay`.
- Daily games call `app.keep()` after each answer and start from `app.kept()`.
- `--below` on `.play` is the height kept free around the board (default 210px).
- `?day=YYYY-MM-DD` replays a given day.
