# Jumby Multiplayer Starter

A plain DOM, TypeScript, and Vite example for sharing a score between two players.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
```

Use Node.js 20.19+ (20.x) or 22.12+. Open the printed URL in two tabs on the
same origin and browser profile:

1. In the first tab select **Create public room**. Give the other player the
   six-character room code or open the room's **Invite link** in the second tab.
2. In the second tab, enter the code, follow the invite, or choose **List rooms**
   and join from the list. **Add point** in either tab to update the shared score.
3. In the first tab select **Leave match**. The remaining player becomes host
   and keeps the score. Open another tab and rejoin to continue playing together.

**Quick match** calls `jumby.multiplayer.quickMatch({ mode: "shared-score", maxPlayers: 2 })`.
When it returns a room with one player, a local bot responds until another
player joins. If no room is available, the same button starts an offline
bot match. The SDK does not provide the bot itself.

The guest sends an `add-point` message. The host checks the sender and updates
the shared score with `room.setState()`; all players render from
`room.onStateChange()`. `room.onHostChange()` lets the new host take over
from the existing snapshot. This is client-authoritative demo logic, not
server-authoritative scoring or anti-cheat.

## Jumby integration

`jumby.config.json` describes a plain DOM game and opts into the platform
splash. Set `VITE_JUMBY_GAME_ID` to your own game ID before publishing. The
vendored SDK defaults `shellOrigin` to `https://jumby.gg`; set
`VITE_JUMBY_SHELL_ORIGIN=https://jumby.games` when building for production Jumby
(or another exact trusted shell origin without a trailing slash).

Locally, the SDK's BroadcastChannel mock connects tabs on the same origin
and with the same game ID; it does not connect different browsers or devices.
Embedded games use the production transport only when the shell grants
multiplayer capabilities. The starter handles unavailable rooms and calls
`room.leave()` when a match ends.

The SDK and protocol are the official v1.0.0 builds from
[SDK PR #4, commit `6288d90`](https://github.com/Jumby-Games/jumby-sdk/commit/6288d90764184d118e8a9db94b8f11bd03551842).
They are vendored so this directory installs independently before publication.

## Key files

- `src/main.ts` — lobby, room creation/join/list, quick match with local bot fallback, shared score state, and host handoff.
- `index.html` — lobby and match DOM markup.
- `vite.config.ts` — sets `base: "./"` for relative asset paths.
- `jumby.config.json` — Jumby manifest and splash configuration.

See the [repository README](../../README.md) and [docs.jumby.games](https://docs.jumby.games) for publishing and full SDK documentation.
