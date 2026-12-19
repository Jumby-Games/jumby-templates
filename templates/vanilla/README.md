# Jumby Vanilla Starter

A Vite + TypeScript project with a plain DOM UI, with no canvas or rendering library.

Use Node.js 20.19+ (20.x) or 22.12+ and run these commands from this directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite and select **Start**, **End round**, then **Restart**.
Edit `src/main.ts` to
start building your game. Run `npm run typecheck` and `npm run build` to
check the project and create `dist/index.html`. `npm run preview` serves that build.

## Jumby integration

`src/game.ts` initializes the default `jumby` singleton and reports
`ready()` → `start()` → `over()` → `restart()`. Restart begins the next
round; don't call `start()` again. Shell pause and resume disable and
re-enable the controls without echoing a lifecycle event. The audio callback
updates the mute state; use it to mute your game's audio.
The starter calls `loadingStart()` before loading, reports progress from
0 to 1, and calls `loadingFinished()` before `ready()`.

The example saves the completed-round count with schema version 1, tracks
`round_complete`, and shows a share link when one is available.

Set `VITE_JUMBY_GAME_ID` in your environment before building for Jumby.
The vendored SDK defaults `shellOrigin` to `https://jumby.gg`; set
`VITE_JUMBY_SHELL_ORIGIN=https://jumby.games` when building for production Jumby
(or another exact trusted shell origin without a trailing slash).

The official v1 SDK and protocol builds are included in `vendor/` so this
directory works independently before npm publication. Once published, you can
replace the local package dependencies with the npm release and remove `vendor/`.

## Key files

- `src/main.ts` — entry point; loads assets, mounts controls, calls `ready()`, and mounts the optional leaderboard.
- `src/game.ts` — initializes `jumby`, wires shell pause/resume/audio callbacks, and manages round state, save, analytics, and share URL.
- `src/controls.ts` — plain DOM status, action button, and share link.
- `src/leaderboard.ts` — headless leaderboard example using `jumby.leaderboards.getTopScores()`.
- `jumby.config.json` — Jumby manifest and splash configuration.

## Splash, cover art, and optional features

- In `jumby.config.json`, `splash.mode: "platform"` uses the shell's loading
  screen and progress bar. Choose `"custom"` for an in-game loader: call
  `ready()` once your own loader can take over. The shell removes the splash
  on `ready()`, not on `loadingFinished()`.
- `backgroundColor` and `accentColor` are six-digit hex colors.
  `showCover` controls whether the platform splash uses your uploaded cover.
  Upload cover art separately in Studio (JPEG, PNG, or WebP, up to 5 MB);
  `showCover` does not upload a file or change the catalogue cover.
- Rewarded ads are optional and handled by the shell. Check
  `jumby.ads.isAvailable("rewarded")`, then offer an opt-in
  `jumby.ads.showRewarded({ placement: "bonus" })` during play or after a
  round. Grant a reward only when the returned `completed` is true.
- Leaderboards are headless: check `jumby.hasCapability("leaderboards.getTopScores")`,
  then use `jumby.leaderboards.getTopScores(boardId, { limit: 3 })` and render
  the results in your game. Keep play available if the capability or scores
  are unavailable. There is no platform leaderboard sidebar. See `src/leaderboard.ts`.

See the [repository README](../../README.md) and [docs.jumby.games](https://docs.jumby.games) for publishing and full SDK documentation.
