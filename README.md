# Tetris

A modern, guideline-inspired Tetris built with TypeScript, React, Vite, and Canvas 2D.

[What's new in v2.0.0](CHANGELOG.md) · [Download the web build](https://github.com/TobiasAlexanderWulff/tetris/releases/tag/v2.0.0)

## Play the release

Extract `tetris-v2.0.0-web.zip` and serve the extracted folder at the root of
a static web server. For a local game, run the following command in the folder
containing `index.html` and open [the game](http://127.0.0.1:8080/).

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Keep the same address and browser profile to reuse local scores and settings.

## Quick start

Development happens on `dev`. The [local M6 build](docs/quality/Abnahme-v2.0.0.md)
was tested with Node.js 24.22.3. The workspace pins pnpm 12.14.0 in [package.json](package.json)
and uses [pnpm-lock.yaml](pnpm-lock.yaml).
Run these commands from the repository root.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the address printed by Vite. Choose **Start game** to play. Press **Escape**
to pause or resume. **Help** on the start and pause screens shows your current
controls. [Back up your highscores](#back-up-and-restore-highscores) before
clearing site data or switching browsers.

## Features

- SRS rotation, 7-bag randomizer, hold, ghost piece, next queue, lock delay, and level-based gravity.
- Scoring with singles, doubles, triples, Tetrises, combos, back-to-back bonuses, and soft/hard-drop points.
- Keyboard, mouse, and touch controls (including tap, drag, soft drop, hard drop, and hold gestures).
- Configurable DAS/ARR, key bindings, 180° rotation, themes, animations, and audio volumes.
- Three selectable pixel-art backgrounds, satin tiles and line clears that light up from the centre.
- Each level brings a rooftop response from the cat and four windows, a passing train or a quiet glint in the corners.
- A dusk train ride on the title screen, a quieter arrangement on pause and a final skyline shaped by the last board.
- Local highscores with ranking, export/import, and migrations.
- Responsive layout for desktop, mobile, and landscape play.

## Tech Stack

- TypeScript (strict), React 18, Vite
- Canvas 2D renderer with HiDPI scaling
- Web Audio API
- pnpm workspaces
- Vitest, Testing Library, Playwright, ESLint, Prettier
- [GitHub Actions](.github/workflows/ci.yml) configured for Node.js 20, lint, typecheck, tests, production builds and Chromium checks

## Project Structure

```
packages/
  core/   # Framework-agnostic game engine (board, pieces, SRS, scoring)
  web/    # React app, canvas renderer, input, audio, UI, highscores
```

`@tetris/core` contains the pure game logic and has no DOM dependencies. `@tetris/web` wires the engine to the browser, rendering, input sources, and UI.

## Architecture and inventory

- [Current architecture in arc42 format](docs/architecture/arc42-current.md) follows a move from input to rendering, sound and the local leaderboard.
- [Release playtest](docs/quality/Release-Spieltest.md) pairs the verified M6 build with a separate phone guide, listening examples and local feedback notes.
- [M6 acceptance report](docs/quality/Abnahme-v2.0.0.md) covers the verified CI build, performance, screenshots, smartphone feedback and listening tests.
- [Earlier acceptance report](docs/quality/Documentation-plan.md) records the pre-1.0 checks on two Node.js versions.
- [Original arc42 assessment](docs/architecture/arc42.md) and [inventory](docs/inventory/2026-12-12.md) document the starting point at `1f317df` and the local files present during the inventory.
- [Product vision](docs/product/Produktvision.md) and [v2.0.0 roadmap](docs/product/v2.0.0-plan.md) describe the 8-bit experience, implementation milestones and acceptance criteria.
- [Playtest notes](docs/product/Weiterentwicklung-plan.md), the [motion study](docs/product/concepts/lichtstudien.html) and two [reference runs](docs/product/Referenzpartien-plan.md) document the prototypes separately from the current web game.

## Commands

```bash
pnpm build        # build the web app and core package
pnpm preview      # preview the production build
pnpm run check    # run lint, typecheck, tests, and the production build
pnpm run test:browser  # test that build in Chromium after the setup below
pnpm test         # run core and web tests
pnpm run typecheck
pnpm run lint
pnpm run format
```

## Controls and navigation

Use ↑ and ↓ to choose an action, then Enter or Space to confirm. A single tap
or click also works. **Settings** and **Help** are available before starting and
while paused. Use ← and → on a tab to change pages. Tab and Shift+Tab move
within the dialog. Escape goes back one level and restores focus.
Select **Start game** or press Enter or Space while it has focus to begin. With touch
controls enabled, a short gesture guide appears before the first round.

Select **Pause** or press Escape during play. **Resume** or Escape in the pause
menu continues the round. The in-game [Help](packages/web/src/ui/HelpModal.tsx)
shows examples, gestures and remapped keys. Enable mouse controls in
**Settings → Input → Mouse & touch**.
Touch in **Auto** mode requires a coarse pointer and a window up to 1024 CSS pixels wide.
Keys below refer to physical US keyboard positions. For example, `KeyZ` is the
key marked Y on a German QWERTZ keyboard.

| Action | [Default keys](packages/web/src/input/types.ts) | Touch on the board | Mouse on the board |
| --- | --- | --- | --- |
| Move | ← / → | Drag sideways | Move sideways |
| Turn left / right | Z / (↑ or X) | Tap left / right half | Wheel up / down |
| Turn 180° (optional, J, L and T) | C | No gesture | Middle click |
| Soft drop | Hold ↓ | Drag down slowly and hold | Hold right button |
| Hard drop | Space | Flick down | Left click |
| Hold a piece | Left Shift | Flick up | Press both buttons together |

In **Settings → Input → Keyboard**, choose **Rebind** and press the new key. Escape or moving focus
away cancels the assignment. To bind Shift itself, press and release it on its own.
Under **Movement**, adjust the delay before a held direction starts repeating (DAS)
and the interval between repeated moves (ARR).

**Restart** asks for confirmation during a paused game. The board, hold and
queue stay hidden in every pause menu. After Game Over, **Play Again** starts a
new round immediately. **Highscores** highlights your run if it appears in the
top ten. Otherwise, a saved rank appears above the table. **Main Menu** or Escape on the result screen returns to the title.
**Personal best** means a new highest positive
score for the mode. A faster run with an equal score can improve your rank.

Each web round draws a random seed for the piece sequence. Pause and resume keep
the current seed. New leaderboard entries store the seed and active play time.
Existing times are unchanged and may include pauses. For reproducible tests,
pass a seed to `createEngine(config, seed)` and repeat the settings changes and
inputs on the same ticks.

## Choose a background

Your first marathon starts in **Dachkonzert** with quiet musical replies from the T and square pieces.
You can change either preference independently. Existing choices carry over.

Open **Settings → Display → Background** from the title or pause menu.
Select **Dachkonzert**, **Fensterplatz** or **Minimal** with the arrows, a click,
a tap or a horizontal swipe on the preview. The gold card previews a location.
The check mark stays on the current choice. **Apply** or Enter confirms it.
**Back** or Escape discards the preview. The [example board](docs/product/Drei-Orte-plan.md)
always shows the same O and stack, even during a paused game.

Changing location preserves the current round and musical timing. Reduced motion
keeps the artwork still. High contrast hides it and keeps all three names selectable.
If the browser blocks storage, the new location lasts until the page reloads.
With storage available, the game keeps a separate copy of the location and motif
preferences. This lets it recover those two fields if an older build removes them.

## Back up and restore highscores

The browser stores settings and up to 50 scores per mode in local storage for
the current site and profile. Different hosts or ports have separate records.
Reloading ends the current round. Exports contain leaderboard data only.

From the start screen or pause menu, open **Settings → Scores**.
Choose **Export (copy)** and save the JSON.
If clipboard access fails, copy the text from the dialog. To restore scores, choose
**Import**, paste the JSON and select **Preview**. **Merge** keeps the best scores
per mode. **Replace…** requires confirmation and overwrites only the listed modes.
An empty list clears that mode when replaced. **Cancel** or Escape leaves scores unchanged.

## Quality review

Run `pnpm run check` from the workspace root. Include both JSON files from
[docs/product/referenzen](docs/product/referenzen) when copying the project.
The core and browser tests replay these inputs. Use the [quality checklist](docs/quality/README.md)
to review the affected player flows in `pnpm preview`. It includes the pre-1.0 findings,
screenshots, and acceptance criteria for each follow-up.

Install the matching Chromium shell once with
`pnpm --filter @tetris/web exec playwright install --only-shell chromium`.
After `pnpm run check`, run `pnpm run test:browser`. Playwright starts a private
preview on port 4179 and a development server on port 4180 for the rooftop and combo tests. Screenshots and failure traces go to
`output/playwright/browser-check/`. Each run replaces the previous test output.

To play [a full round](docs/product/Partie-plan.md), open `/`, select **Start game**,
pause while holding ↓, release it and open **Help**. Press Escape twice to return
to play. The score should stay put until the next scoring action. The [19-second audio
example](docs/product/nachweise/m4-partie.mp3) demonstrates how the four synchronized
tracks change on start, pause, resume and a new personal best.

To try [the tenth row](docs/product/Dachkonzert-plan.md) in one move, open
`/src/test/roof.html` on the `pnpm dev` server. Choose **Start game**, let the music
begin and press **Space** or flick down. Move the L immediately. To compare all
three backgrounds, pause, choose a new location and confirm **Restart** to repeat
the setup. This development page skips highscore submission and stays out of the
production build. The regular marathon at `/` starts with a fresh seed.

To try [two consecutive four-row clears](docs/product/Combos-plan.md), open
`/src/test/combo.html` on the development server. Choose **Start game**, let the theme
start and press **Space** twice or flick down twice. Press **Enter** after the
second clear to try another rooftop scene. Load `/src/test/combo.html#singles`
in a new tab for four single clears. Both rehearsals skip highscore submission.
In **Settings → Sound**, **T & O music motifs** toggles the optional answers
without changing the immediate effects or the backing track.
[Compare the same 18 seconds with and without both motifs](docs/product/Klangbild.md#zehn-minuten-im-vergleich).

For a silent Web Audio check, run `pnpm dev` and open `/src/test/audio.html` on
the local server. The [audio check](docs/quality/Sound-plan.md#messung-wiederholen)
measures master volume, mute and both buses, and reports decoded sample memory.
The [rooftop asset notes](docs/product/Dachkonzert-plan.md#herkunft-und-wiederherstellung)
cover the typeface and theme. The [combo notes](docs/product/Combos-plan.md#herkunft-und-erzeugung) cover the WAV and FLAC cue banks. The [isolated music export](docs/quality/Music-export.md)
covers the earlier Ogg tracks.

## Development Workflow

- Development happens on the `dev` branch.
- `main` is intended for production. The checked-in CI workflow runs checks and builds without deploying.
- Keep changes on `dev` until they are ready to be merged into `main`.
