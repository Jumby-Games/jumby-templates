/// <reference types="vite/client" />

import jumby, { type MultiplayerRoom } from "@jumby/game-sdk";
import "./style.css";

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const lobby = get("lobby");
const matchView = get("match-view");
const notice = get("notice");
const codeInput = get<HTMLInputElement>("code");
const rooms = get("rooms");
const invite = get<HTMLAnchorElement>("invite");
const add = get<HTMLButtonElement>("add");

const mode = "shared-score";
let room: MultiplayerRoom | null = null;
let showBot = false;
let matchActive = false;
let played = false;
let paused = false;
let connected = true;
let busy = false;
let offlineScore = 0;
let latestHostWrite = 0;
let botTurn: number | undefined;
let subscriptions: Array<() => void> = [];

function sharedScore() {
  const value = room?.state.score;
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function renderMatch() {
  const bot = showBot && (!room || room.players.length === 1);
  if (!bot) window.clearTimeout(botTurn);
  get("role").textContent = !room ? "Offline" : room.isHost ? "Host" : "Guest";
  get("players").textContent = bot ? "You + bot" : String(room?.players.length ?? 0);
  get("score").textContent = String(room ? sharedScore() : offlineScore);
  add.disabled = paused || !connected || (!bot && (room?.players.length ?? 0) < 2);
  notice.textContent = !connected ? "Connection lost. Reconnecting…" :
    paused ? "Paused by the player shell." :
    bot ? (room ? "Playing with a bot until someone joins." : "No online opponent. Playing with an offline bot.") :
    room?.players.length === 1 ? "Waiting for another player. Share the invite or room code." : "Match in progress.";
}

function publishPoint() {
  if (!room?.isHost || !connected) return;
  const next = Math.max(sharedScore(), latestHostWrite) + 1;
  if (!Number.isSafeInteger(next)) return;
  room.setState({ score: next });
  latestHostWrite = next;
}

function beginMatch(joined: MultiplayerRoom | null, useBot: boolean) {
  if (played) jumby.restart();
  else jumby.start();

  played = matchActive = true;
  room = joined;
  showBot = useBot;
  connected = true;
  offlineScore = latestHostWrite = 0;
  get("room-code").textContent = joined?.code ?? "";
  for (const element of document.querySelectorAll<HTMLElement>(".invite")) element.hidden = !joined;
  invite.hidden = !joined;
  if (joined) {
    invite.href = joined.shareUrl;
    subscriptions = [
      joined.onMessage((event, payload, fromId) => {
        if (event === "add-point" && payload === null && fromId !== joined.selfId &&
          joined.players.some(({ id }) => id === fromId)) {
          try { publishPoint(); } catch { notice.textContent = "Could not update the score."; }
        }
      }),
      joined.onStateChange(() => {
        connected = true;
        renderMatch();
      }),
      joined.onPlayersChange(() => {
        connected = true;
        renderMatch();
      }),
      joined.onHostChange(() => {
        latestHostWrite = sharedScore();
        renderMatch();
      }),
      joined.onDisconnect(() => {
        connected = false;
        latestHostWrite = 0;
        window.clearTimeout(botTurn);
        renderMatch();
      }),
    ];
  }
  lobby.hidden = true;
  matchView.hidden = false;
  renderMatch();
}

function leaveMatch() {
  if (!matchActive) return;
  window.clearTimeout(botTurn);
  for (const unsubscribe of subscriptions) unsubscribe();
  subscriptions = [];
  room?.leave();
  room = null;
  matchActive = false;
  jumby.over();
  matchView.hidden = true;
  lobby.hidden = false;
  rooms.replaceChildren();
  notice.textContent = "Choose a match or join a room.";
}

async function lobbyAction(action: () => Promise<void>) {
  if (busy || matchActive) return;
  busy = true;
  const controls = [...lobby.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button")];
  for (const control of controls) control.disabled = true;
  notice.textContent = "Connecting…";
  try {
    await action();
  } catch {
    notice.textContent = "Could not connect. Check the room code or try again.";
  } finally {
    for (const control of controls) control.disabled = false;
    busy = false;
  }
}

function enterRoom(getRoom: () => Promise<MultiplayerRoom | null>) {
  return lobbyAction(async () => {
    const joined = await getRoom();
    if (joined) beginMatch(joined, false);
    else notice.textContent = "Multiplayer is unavailable.";
  });
}

function wireControls() {
  get("match").addEventListener("click", () => void lobbyAction(async () => {
    // The SDK may create an open room with no opponent; keep it open while the bot plays.
    const joined = await jumby.multiplayer.quickMatch({ mode, maxPlayers: 2 }).catch(() => null);
    beginMatch(joined, true);
  }));
  get("create").addEventListener("click", () => void enterRoom(() =>
    jumby.multiplayer.createRoom({ maxPlayers: 2, isPublic: true, metadata: { mode } })
  ));
  get("join").addEventListener("submit", (event) => {
    event.preventDefault();
    const code = codeInput.value.trim().toUpperCase();
    void enterRoom(() => jumby.multiplayer.joinRoom(code));
  });
  get("browse").addEventListener("click", () => void lobbyAction(async () => {
    const listings = await jumby.multiplayer.listRooms();
    rooms.replaceChildren();
    for (const { id, code, playerCount, maxPlayers } of listings) {
      const entry = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `Join ${code} (${playerCount}/${maxPlayers})`;
      button.addEventListener("click", () => void enterRoom(() => jumby.multiplayer.joinRoom(id)));
      entry.append(button);
      rooms.append(entry);
    }
    notice.textContent = listings.length ? "Select an open room." : "No open rooms found.";
  }));
  add.addEventListener("click", () => {
    if (add.disabled) return;
    try {
      if (!room) offlineScore++;
      else if (room.isHost) publishPoint();
      else room.send("add-point", null);
      renderMatch();

      if (showBot && (!room || room.players.length === 1)) {
        window.clearTimeout(botTurn);
        botTurn = window.setTimeout(() => {
          if (!matchActive || paused || !connected || (room && room.players.length > 1)) return;
          try {
            if (room) publishPoint();
            else offlineScore++;
            renderMatch();
          } catch { notice.textContent = "Could not update the score."; }
        }, 350);
      }
    } catch {
      notice.textContent = "Could not update the score.";
    }
  });
  get("leave").addEventListener("click", leaveMatch);
  window.addEventListener("pagehide", leaveMatch);
}

async function main() {
  function setPaused(value: boolean) {
    paused = value;
    if (paused) window.clearTimeout(botTurn);
    if (matchActive) renderMatch();
  }
  jumby.on("game.pause", () => setPaused(true));
  jumby.on("game.resume", () => setPaused(false));
  await jumby.initialize({
    gameId: import.meta.env.VITE_JUMBY_GAME_ID || "jumby-multiplayer-starter",
    shellOrigin: import.meta.env.VITE_JUMBY_SHELL_ORIGIN,
  });
  jumby.loadingStart();
  jumby.loadingProgress(0);
  wireControls();
  lobby.hidden = false;
  notice.textContent = "Choose a match or join a room.";
  jumby.loadingProgress(1);
  jumby.loadingFinished();
  jumby.ready();

  const code = await jumby.share.getParam("room").catch(() => null);
  if (code && /^[A-Z0-9]{6}$/i.test(code) && !matchActive && !busy) {
    codeInput.value = code.toUpperCase();
    await enterRoom(() => jumby.multiplayer.joinRoom(codeInput.value));
  }
}

main().catch((error: unknown) => {
  console.error(error);
  notice.textContent = "Could not start the multiplayer starter.";
});
