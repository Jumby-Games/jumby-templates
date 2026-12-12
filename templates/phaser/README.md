# Jumby Phaser Starter

A Vite + TypeScript project with a Phaser scene.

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

The example saves the completed-round count with schema version 1, tracks
`round_complete`, and shows a share link when one is available.
Phaser applies mute to its sound manager and offers an optional commercial
break between rounds when the shell grants that capability.

Set `VITE_JUMBY_GAME_ID` in your environment before building for Jumby.
The default shell origin is `https://jumby.gg`; set `VITE_JUMBY_SHELL_ORIGIN`
only if using a different trusted shell, as an exact origin without a trailing slash.

The official v1 SDK and protocol builds are included in `vendor/` so this
directory works independently before npm publication. Once published, you can
replace the local package dependencies with the npm release and remove `vendor/`.
