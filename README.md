# Tetris

A modern, guideline-inspired Tetris built with TypeScript, React, Vite, and Canvas 2D.

## Quick start

Development happens on `dev`. Local checks passed with Node.js 24.22.3 and
20.20.2. The workspace pins pnpm 12.14.0 in [package.json](package.json)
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
- Music and SFX driven by game events through a small audio service.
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
- [Acceptance report](docs/quality/Documentation-plan.md) records the two local Node.js environments, test results and outstanding checks.
- [Original arc42 assessment](docs/architecture/arc42.md) and [inventory](docs/inventory/2026-12-12.md) document the starting point at `1f317df` and the local files present during the inventory.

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

Open **Settings** or **Help** before starting or while paused. Use Tab and Shift+Tab
to move within the current dialog. Escape returns focus to the button that opened it.
Select **Start game** or press Enter or Space while it has focus to begin. With touch
controls enabled, a short gesture guide appears before the first round.

Select **Pause** or press Escape during play. **Resume** or Escape in the pause
menu continues the round. The in-game [Help](packages/web/src/ui/HelpModal.tsx)
is the reference for gestures and remapped keys. Enable mouse controls in **Settings**.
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

In **Settings**, choose **Rebind** and press the new key. Escape or moving focus
away cancels the assignment. To bind Shift itself, press and release it on its own.
Under **Movement**, adjust the delay before a held direction starts repeating (DAS)
and the interval between repeated moves (ARR).

**Restart** asks for confirmation during a paused game. After Game Over it starts
a new round immediately. Saved highscores are kept in both cases. Game Over highlights
your run if it appears in the top ten. **Personal best** means a new highest positive
score for the mode. A faster run with an equal score can improve your rank.

Each web round draws a random seed for the piece sequence. Pause and resume keep
the current seed. New leaderboard entries store the seed and active play time.
Existing times are unchanged and may include pauses. For reproducible tests,
pass a seed to `createEngine(config, seed)` and repeat the settings changes and
inputs on the same ticks.

## Back up and restore highscores

The browser stores settings and up to 50 scores per mode in local storage for
the current site and profile. Different hosts or ports have separate records.
Reloading ends the current round. Exports contain leaderboard data only.

From the start screen or pause menu, open **Settings → Highscores**.
Choose **Export (copy)** and save the JSON.
If clipboard access fails, copy the text from the dialog. To restore scores, choose
**Import**, paste the JSON and select **Preview**. **Merge** keeps the best scores
per mode. **Replace…** requires confirmation and overwrites only the listed modes.
An empty list clears that mode when replaced. **Cancel** or Escape leaves scores unchanged.

## Quality review

Run `pnpm run check` from the workspace root. Use the [quality checklist](docs/quality/README.md)
to review the affected player flows in `pnpm preview`. It includes the pre-1.0 findings,
screenshots, and acceptance criteria for each follow-up.

Install the matching Chromium shell once with
`pnpm --filter @tetris/web exec playwright install --only-shell chromium`.
After `pnpm run check`, run `pnpm run test:browser`. Playwright starts a private
preview on port 4179. Screenshots and failure traces go to
`output/playwright/browser-check/`. Each run replaces the previous test output.

For a silent Web Audio check, run `pnpm dev` and open `/src/test/audio.html` on
the local server. The [audio check](docs/quality/Sound-plan.md#messung-wiederholen)
measures master volume, mute and both buses, and reports decoded sample memory.
Use the [isolated music export](docs/quality/Music-export.md) to compare generated
tracks with the shipped Ogg files.

## Development Workflow

- Development happens on the `dev` branch.
- `main` is intended for production. The checked-in CI workflow runs checks and builds without deploying.
- Keep changes on `dev` until they are ready to be merged into `main`.
