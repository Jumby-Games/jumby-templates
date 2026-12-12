# jumby-templates

Starter projects for building browser games for Jumby.

| Template | Stack |
| --- | --- |
| [`vanilla`](templates/vanilla) (default) | Vite + TypeScript, no canvas or rendering library |
| [`react`](templates/react) | Vite + TypeScript + React |
| [`phaser`](templates/phaser) | Vite + TypeScript + Phaser |
| [`pixi`](templates/pixi) | Vite + TypeScript + PixiJS |

Use `jumby init --template <name>` with the Jumby CLI, or browse and copy any
directory under `templates/`. The CLI's default is `vanilla`. Each directory
is a complete project: copy it as-is, including its dotfiles and `sdk-preview/`.

Use Node.js 20.19+ (20.x) or 22.12+. In the copied directory:

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

The build writes `dist/index.html`. The starter signals `game.ready` when its
UI loads and `game.start` when you select **Start**.

## SDK availability

The official [`@jumby/game-sdk`](https://github.com/Jumby-Games/jumby-sdk)
isn't published yet. Each project imports it by package name and resolves it to
its own local `sdk-preview/` dependency so the starter works on its own. The
preview emits local events only; it does not connect to the Jumby player shell
and cannot be used to publish a game. Follow the individual template README
to replace it once the official SDK is available.
