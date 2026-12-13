# jumby-templates

Starter projects for building browser games for Jumby.

| Template | Stack |
| --- | --- |
| [`vanilla`](templates/vanilla) (default) | Vite + TypeScript, no canvas or rendering library |
| [`react`](templates/react) | Vite + TypeScript + React |
| [`phaser`](templates/phaser) | Vite + TypeScript + Phaser |
| [`pixi`](templates/pixi) | Vite + TypeScript + PixiJS |
| [`multiplayer`](templates/multiplayer) | Vite + TypeScript, shared room state and host handoff |

Use `jumby init --template <name>` with the Jumby CLI, or browse and copy any
directory under `templates/`. The CLI's default is `vanilla`. Each directory
is a complete project: copy it as-is, including its dotfiles and `vendor/`.

Use Node.js 20.19+ (20.x) or 22.12+. In the copied directory:

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

The build writes `dist/index.html`. See each template's README for the controls
and how to try it locally.

## SDK availability

Until the SDK is on npm, the single-player templates include the SDK and protocol
v1.0.0 distributions built from
[`jumby-sdk@a1bb924`](https://github.com/Jumby-Games/jumby-sdk/commit/a1bb924ef980ec97a1e3d3b22c1437ad563451a4).
The JavaScript and declarations are unchanged; the SDK manifest uses a regular
protocol version range instead of pnpm's workspace range. The SDK runs in
standalone mode locally and connects to the Jumby shell when embedded.

The multiplayer starter pins the newer distributions from
[SDK PR #4](https://github.com/Jumby-Games/jumby-sdk/pull/4).
