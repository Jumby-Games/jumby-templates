# Jumby Vanilla Starter

A Vite + TypeScript project with a plain DOM UI, with no canvas or rendering library.

Use Node.js 20.19+ (20.x) or 22.12+ and run these commands from this directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite and select **Start**. Edit `src/main.ts` to
start building your game. Run `npm run typecheck` and `npm run build` to
check the project and create `dist/index.html`. `npm run preview` serves that build.

## Jumby integration

The starter calls `Jumby.initialize({ gameId })` and reports `game.ready`
and `game.start`. Until the official [`@jumby/game-sdk`](https://github.com/Jumby-Games/jumby-sdk)
is published, npm resolves the import to `sdk-preview/`. This local preview
does not connect to the Jumby player shell and cannot be used for publishing.

When the official SDK is available, install its published version in place of
the file dependency, remove `sdk-preview/`, and update the SDK version in
`jumby.config.json`. Replace the placeholder game ID in `src/main.ts` with
your Jumby game ID and adapt the lifecycle calls to the released SDK API.
