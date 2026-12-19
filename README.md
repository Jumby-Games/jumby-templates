# jumby-templates

Opt-in Vite + TypeScript starter projects for building browser games for [Jumby](https://jumby.games).

> **Looking for the zero-build starter?** `jumby init` in [`jumby-cli`](https://github.com/Jumby-Games/jumby-cli) defaults to a plain HTML + JS project (`html`) that loads the hosted v1 SDK (`https://runtime.jumby.app/sdk/v1/jumby-sdk.global.js`) with no bundler required. Use the templates in this repository when you want a self-contained Vite + TypeScript setup with a specific framework or multiplayer example.

For guides, SDK reference, and publishing docs, see [docs.jumby.games](https://docs.jumby.games).

## Templates

| Template | Stack | What it demonstrates |
| --- | --- | --- |
| [`vanilla`](templates/vanilla) | Vite + TypeScript (plain DOM) | Lifecycle, loading progress, cloud save, analytics, share links, headless leaderboards (`src/leaderboard.ts`) |
| [`react`](templates/react) | Vite + TypeScript + React 19 | Lifecycle, loading progress, save, analytics, share links in a React UI |
| [`phaser`](templates/phaser) | Vite + TypeScript + Phaser 3 | Phaser scene loader progress, `this.sound.mute` integration, optional commercial ad break |
| [`pixi`](templates/pixi) | Vite + TypeScript + PixiJS 8 | Responsive PixiJS stage (`ResizeObserver`), `Assets.load` progress reporting, lifecycle |
| [`multiplayer`](templates/multiplayer) | Vite + TypeScript (plain DOM) | Public rooms, room codes, invite links, quick match with local bot fallback, shared state, host handoff |

## Using a template

### With Jumby CLI

The [Jumby CLI](https://github.com/Jumby-Games/jumby-cli) scaffolds the default zero-build `html` starter or opt-in Vite + TypeScript templates (`minimal`, `react`, `phaser`, `pixi`, `three`, `multiplayer`):

```sh
jumby init my-game                        # default: plain HTML + JS (zero build)
jumby init my-game --template react       # opt-in Vite + TypeScript framework template
jumby init my-game --template multiplayer # opt-in multiplayer template
```

### By copying from this repository

Each directory under `templates/` is a complete, standalone project. Copy the directory as-is, including dotfiles (`.gitignore`) and `vendor/`.

Requires Node.js `20.19+` (`20.x`) or `22.12+`:

```sh
npm ci
npm run dev        # local Vite dev server
npm run typecheck  # tsc --noEmit
npm run build      # writes dist/index.html with relative ./ asset paths
npm run preview    # serve dist/ locally
```

See each template's `README.md` for controls and local testing instructions.

## Project structure

Every template follows the same layout:

```text
templates/<name>/
├── jumby.config.json   # Jumby manifest (slug, engine, entry, splash, build)
├── index.html          # HTML entry point
├── package.json        # Scripts and dependencies
├── package-lock.json   # Locked dependency tree
├── tsconfig.json       # TypeScript configuration
├── public/             # Static assets (favicon, starter badge)
├── src/                # Game entry point, SDK lifecycle wrapper, UI/scene code
└── vendor/             # Vendored @jumby/game-sdk and @jumby/protocol v1.0.0 builds
```

## Configuration

### `jumby.config.json`

Each template ships with a `jumby.config.json` manifest:

- `name` / `slug`: Display name and game slug.
- `engine`: Framework identifier (`vanilla`, `react`, `phaser`, `pixi`).
- `entry`: Built HTML entry point (`dist/index.html`).
- `splash`: Controls the player shell loading screen:
  - `mode`: `"platform"` uses the Jumby shell's loading screen and progress bar; `"custom"` hands off to an in-game loader once `jumby.ready()` is called. The shell removes the splash on `ready()`, not on `loadingFinished()`.
  - `backgroundColor` / `accentColor`: Six-digit hex colors.
  - `showCover`: Whether the platform splash displays your uploaded cover art (uploaded separately in Studio; JPEG, PNG, or WebP up to 5 MB).
- `build`: Build command (`npm run build`) and output directory (`dist`). All templates build with a relative Vite base (`./`) so assets resolve under Jumby's runtime.

### Environment variables

Set these before building for Jumby:

| Variable | Purpose |
| --- | --- |
| `VITE_JUMBY_GAME_ID` | Your game ID from Jumby Studio / CLI. |
| `VITE_JUMBY_SHELL_ORIGIN` | Exact trusted parent shell origin with no trailing slash (for example `https://jumby.games`). The vendored v1.0.0 SDK defaults to `https://jumby.gg`, so set `VITE_JUMBY_SHELL_ORIGIN=https://jumby.games` when building for production Jumby. |

## Local playtesting and publishing

Once your game builds cleanly, use [`jumby-cli`](https://github.com/Jumby-Games/jumby-cli) to test inside the Jumby Playtest shell, validate the build, and publish:

```sh
jumby dev       # run locally in the Jumby Playtest shell
jumby validate  # verify jumby.config.json and built dist/ bundle
jumby build     # run the configured build command
jumby publish   # upload and publish to Jumby
```

See [docs.jumby.games](https://docs.jumby.games) for full CLI, SDK, and Studio publishing documentation.

## Vendored SDK

Until `@jumby/game-sdk` and `@jumby/protocol` are published on npm, each template vendors the v1.0.0 distributions in `vendor/` so it installs and builds independently:

- **Single-player templates (`vanilla`, `react`, `phaser`, `pixi`)**: built from [`jumby-sdk@a1bb924`](https://github.com/Jumby-Games/jumby-sdk/commit/a1bb924ef980ec97a1e3d3b22c1437ad563451a4).
- **Multiplayer template (`multiplayer`)**: built from [SDK PR #4 (`6288d90`)](https://github.com/Jumby-Games/jumby-sdk/commit/6288d90764184d118e8a9db94b8f11bd03551842).

The JavaScript and TypeScript declarations are unchanged; the vendored SDK manifest replaces pnpm's workspace protocol range with a standard semver range (`^1.0.0`). Locally, the SDK runs in standalone mode; when embedded in Jumby, it completes the shell handshake automatically.

Once the packages are on npm, replace the `file:./vendor/...` entries in `package.json` with the published versions and remove `vendor/`.

## CI and contributing

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) verifies every template on Node.js 22 (`npm ci`, `npm run typecheck`, `npm run build`).

When adding or updating a template:

1. Keep the directory under `templates/<name>/` self-contained with its own `package-lock.json`, `jumby.config.json`, and `README.md`.
2. Configure Vite with relative base paths (`--base=./` or `base: "./"` in `vite.config.ts`).
3. Add the template name to the matrix in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and the table above.

## Related repositories

- [docs.jumby.games](https://docs.jumby.games) ([`Jumby-Games/jumby-docs`](https://github.com/Jumby-Games/jumby-docs)) — Developer documentation, SDK guides, and `llms.txt`
- [`Jumby-Games/jumby-cli`](https://github.com/Jumby-Games/jumby-cli) — CLI for scaffolding (`jumby init`), local playtesting (`jumby dev`), validation, and publishing
- [`Jumby-Games/jumby-sdk`](https://github.com/Jumby-Games/jumby-sdk) — `@jumby/game-sdk` and `@jumby/protocol` source
