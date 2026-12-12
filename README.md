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
is a complete project: copy it as-is, including its dotfiles and `vendor/`.

Use Node.js 20.19+ (20.x) or 22.12+. In the copied directory:

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

The build writes `dist/index.html`. Select **Start**, **End round**, and
**Restart** to try the SDK lifecycle. Completed rounds are saved across reloads.

## SDK availability

Until the SDK is on npm, each template includes the official SDK and protocol
v1.0.0 distributions built from
[`jumby-sdk@bf68719`](https://github.com/Jumby-Games/jumby-sdk/commit/bf687196b3eb7ce9a1d02acc3ad3dcdf09efc85f).
The JavaScript and declarations are unchanged; the SDK manifest uses a regular
protocol version range instead of pnpm's workspace range. The SDK runs in
standalone mode locally and connects to the Jumby shell when embedded.
