/// <reference types="vite/client" />

import jumby from "@jumby/game-sdk";

export interface GameState {
  phase: "loading" | "ready" | "running" | "over";
  paused: boolean;
  muted: boolean;
  rounds: number;
  shareUrl: string | null;
}

export const actionLabels = {
  loading: "Loading…",
  ready: "Start",
  running: "End round",
  over: "Restart",
};

export async function createGame() {
  const state: GameState = {
    phase: "loading", paused: false, muted: false, rounds: 0, shareUrl: null,
  };
  const listeners = new Set<(state: GameState) => void>();
  const update = (changes: Partial<GameState>) => {
    Object.assign(state, changes);
    for (const listener of listeners) listener({ ...state });
  };

  function onPause() { update({ paused: true }); }
  function onResume() { update({ paused: false }); }
  function onAudioMute(muted: boolean) { update({ muted }); }

  // Apply shell controls locally; don't echo them back as lifecycle reports.
  jumby.on("game.pause", onPause);
  jumby.on("game.resume", onResume);
  jumby.on("game.audioMute", ({ muted }) => onAudioMute(muted));

  await jumby.initialize({
    gameId: import.meta.env.VITE_JUMBY_GAME_ID || "replace-with-your-game-id",
    shellOrigin: import.meta.env.VITE_JUMBY_SHELL_ORIGIN,
    save: { schemaVersion: 1 },
  });

  jumby.loadingStart();
  jumby.loadingProgress(0);
  let progress = 0;
  function loadingProgress(next: number) {
    if (next <= progress) return;
    jumby.loadingProgress(next);
    progress = next;
  }

  const saved = await jumby.save.get("completed-rounds").catch(console.warn);
  if (typeof saved === "number" && Number.isSafeInteger(saved) && saved >= 0) {
    update({ rounds: saved });
  }

  void jumby.share.createUrl({ source: "starter" })
    .then((shareUrl) => update({ shareUrl })).catch(console.warn);

  return {
    loadingProgress,
    subscribe(listener: (state: GameState) => void) {
      listeners.add(listener);
      listener({ ...state });
      return () => { listeners.delete(listener); };
    },
    ready() {
      loadingProgress(1);
      jumby.loadingFinished();
      jumby.ready();
      update({ phase: "ready" });
    },
    advance() {
      if (state.paused) return;
      switch (state.phase) {
        case "ready":
          jumby.start();
          update({ phase: "running" });
          break;
        case "running": {
          jumby.over();
          const rounds = state.rounds + 1;
          update({ phase: "over", rounds });
          void jumby.save.set("completed-rounds", rounds).catch(console.warn);
          void jumby.analytics.track("round_complete", { rounds }).catch(console.warn);
          break;
        }
        case "over":
          jumby.restart();
          update({ phase: "running" });
          break;
      }
    },
  };
}

export type Game = Awaited<ReturnType<typeof createGame>>;

export function statusText({ phase, paused, muted, rounds }: GameState) {
  const status = paused ? "Paused" : { loading: "Loading", ready: "Ready", running: "Playing", over: "Round complete" }[phase];
  return `${status} · Rounds completed: ${rounds} · Audio: ${muted ? "muted" : "unmuted"}`;
}
