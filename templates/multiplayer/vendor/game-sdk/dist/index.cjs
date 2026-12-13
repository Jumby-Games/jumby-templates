"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  DEFAULT_SHELL_ORIGIN: () => DEFAULT_SHELL_ORIGIN,
  Jumby: () => Jumby,
  JumbyError: () => JumbyError,
  SDK_VERSION: () => SDK_VERSION,
  default: () => index_default,
  jumby: () => jumby
});
module.exports = __toCommonJS(index_exports);
var import_protocol7 = require("@jumby/protocol");

// package.json
var version = "1.0.0";

// src/error.ts
var JumbyError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "JumbyError";
  }
};

// src/lifecycle.ts
var transitions = {
  "game.ready": { loading: "ready" },
  "game.start": { ready: "running" },
  "game.pause": { running: "paused" },
  "game.resume": { paused: "running" },
  "game.over": { running: "over", paused: "over" },
  "game.restart": { over: "running" }
};
var _state, _loadState, _last;
var Lifecycle = class {
  constructor() {
    __privateAdd(this, _state, "loading");
    __privateAdd(this, _loadState, "idle");
    __privateAdd(this, _last);
  }
  advance(event, send) {
    if (event.type === "game.loadingStart") {
      if (__privateGet(this, _loadState) !== "idle") {
        throw new JumbyError("INVALID_LIFECYCLE", "Cannot report game.loadingStart while already loading.");
      }
      send();
      __privateSet(this, _loadState, "loading");
      __privateSet(this, _last, event.type);
      return;
    }
    if (event.type === "game.loadingProgress") {
      if (__privateGet(this, _loadState) !== "loading") {
        throw new JumbyError("INVALID_LIFECYCLE", "Cannot report game.loadingProgress when not loading.");
      }
      send();
      __privateSet(this, _last, event.type);
      return;
    }
    if (event.type === "game.loadingFinished") {
      if (__privateGet(this, _loadState) !== "loading") {
        throw new JumbyError("INVALID_LIFECYCLE", "Cannot report game.loadingFinished when not loading.");
      }
      send();
      __privateSet(this, _loadState, "idle");
      __privateSet(this, _last, event.type);
      return;
    }
    const next = event.type === "game.error" ? __privateGet(this, _state) : transitions[event.type][__privateGet(this, _state)];
    if (!next || __privateGet(this, _last) === event.type) {
      throw new JumbyError("INVALID_LIFECYCLE", `Cannot report ${event.type} in the ${__privateGet(this, _state)} state.`);
    }
    send();
    __privateSet(this, _state, next);
    __privateSet(this, _last, event.type);
  }
};
_state = new WeakMap();
_loadState = new WeakMap();
_last = new WeakMap();
var scrollKeys = /* @__PURE__ */ new Set([" ", "Spacebar", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
function lockFrameScroll(frame) {
  const cancelWheel = (event) => {
    if (!event.ctrlKey) event.preventDefault();
  };
  const cancelKey = (event) => {
    if (!scrollKeys.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target?.closest?.("input, textarea, select, button, [contenteditable]:not([contenteditable='false'])")) return;
    event.preventDefault();
  };
  frame.addEventListener("wheel", cancelWheel, { passive: false });
  frame.addEventListener("keydown", cancelKey);
  return () => {
    frame.removeEventListener("wheel", cancelWheel);
    frame.removeEventListener("keydown", cancelKey);
  };
}

// src/economy.ts
var import_protocol = require("@jumby/protocol");
var key = "_jumby_economy";
var initial = () => ({ currencies: {}, items: {}, upgrades: {} });
function validAmount(amount2) {
  return typeof amount2 === "number" && Number.isSafeInteger(amount2) && amount2 >= 0;
}
function counts(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) && Object.values(value).every(validAmount);
}
function state(value) {
  if (value === void 0) return initial();
  if (value === null || typeof value !== "object" || Array.isArray(value) || !counts(value.currencies) || !counts(value.items) || !counts(value.upgrades)) {
    throw new JumbyError("INVALID_ECONOMY_STATE", "The saved economy state is invalid.");
  }
  return { ...value, currencies: value.currencies, items: value.items, upgrades: value.upgrades };
}
function validateId(id2) {
  if (typeof id2 !== "string" || !id2.trim()) throw new JumbyError("INVALID_ECONOMY_ID", "An economy identifier is required.");
}
function count(values, id2) {
  return Object.prototype.hasOwnProperty.call(values, id2) ? values[id2] : 0;
}
function amount(value) {
  if (!validAmount(value)) throw new JumbyError("INVALID_ECONOMY_AMOUNT", "Economy counts must be nonnegative safe integers.");
  return value;
}
function createEconomy(save, track) {
  return {
    async getState() {
      return state(await save.api.get(key));
    },
    async setState(value) {
      if (!(0, import_protocol.isJsonValue)(value)) throw new JumbyError("INVALID_ECONOMY_STATE", "The economy state must be JSON-compatible.");
      await save.api.set(key, state(value));
    },
    async changeCurrency(currency, delta) {
      validateId(currency);
      if (!Number.isSafeInteger(delta)) throw new JumbyError("INVALID_ECONOMY_AMOUNT", "Currency changes must be safe integers.");
      const balance = await save.update(key, (raw) => {
        const value = state(raw);
        const result = amount(count(value.currencies, currency) + delta);
        return { value: { ...value, currencies: { ...value.currencies, [currency]: result } }, result };
      });
      void track("currency_change", { currency, delta, balance }).catch(() => {
      });
      return balance;
    },
    async purchaseItem({ itemId, currency, price, quantity = 1 }) {
      validateId(itemId);
      validateId(currency);
      if (!validAmount(price) || !validAmount(quantity) || quantity === 0) {
        throw new JumbyError("INVALID_ECONOMY_AMOUNT", "Price must be nonnegative and quantity must be positive.");
      }
      const cost = amount(price * quantity);
      const purchase = await save.update(key, (raw) => {
        const value = state(raw);
        const balance = count(value.currencies, currency);
        if (balance < cost) return { result: null };
        const remaining = balance - cost;
        return {
          value: {
            ...value,
            currencies: { ...value.currencies, [currency]: remaining },
            items: { ...value.items, [itemId]: amount(count(value.items, itemId) + quantity) }
          },
          result: { balance: remaining }
        };
      });
      if (!purchase) return false;
      void track("currency_change", { currency, delta: -cost, balance: purchase.balance }).catch(() => {
      });
      void track("item_purchased", { itemId, currency, price, quantity }).catch(() => {
      });
      return true;
    }
  };
}

// src/multiplayer.ts
var import_protocol5 = require("@jumby/protocol");

// src/multiplayer-local.ts
var import_protocol3 = require("@jumby/protocol");

// src/multiplayer-room.ts
var import_protocol2 = require("@jumby/protocol");
function fitsStateLimit(state2) {
  return new TextEncoder().encode(JSON.stringify(state2)).byteLength <= 32 * 1024;
}
function freezeJson(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freezeJson);
    Object.freeze(value);
  }
  return value;
}
var _id, _code, _selfId, _hostId, _players, _state2, _events, _transport, _resolve, _reject, _closed, _connected, _RoomClient_instances, close_fn, replacePlayers_fn, send_fn, on_fn, emit_fn;
var RoomClient = class {
  constructor(inviteUrl, onClose, reportError) {
    this.inviteUrl = inviteUrl;
    this.onClose = onClose;
    this.reportError = reportError;
    __privateAdd(this, _RoomClient_instances);
    __privateAdd(this, _id, "");
    __privateAdd(this, _code, "");
    __privateAdd(this, _selfId, "");
    __privateAdd(this, _hostId, "");
    __privateAdd(this, _players, Object.freeze([]));
    __privateAdd(this, _state2, Object.freeze({}));
    __privateAdd(this, _events, new EventTarget());
    __privateAdd(this, _transport);
    __privateAdd(this, _resolve);
    __privateAdd(this, _reject);
    __privateAdd(this, _closed, false);
    __privateAdd(this, _connected, false);
    this.ready = new Promise((resolve, reject) => {
      __privateSet(this, _resolve, resolve);
      __privateSet(this, _reject, reject);
    });
  }
  get id() {
    return __privateGet(this, _id);
  }
  get code() {
    return __privateGet(this, _code);
  }
  get shareUrl() {
    return typeof this.inviteUrl === "string" ? this.inviteUrl : this.inviteUrl(this.code);
  }
  get selfId() {
    return __privateGet(this, _selfId);
  }
  get isHost() {
    return __privateGet(this, _hostId) === __privateGet(this, _selfId);
  }
  get players() {
    return __privateGet(this, _players);
  }
  get state() {
    return __privateGet(this, _state2);
  }
  attach(transport) {
    if (__privateGet(this, _closed)) transport.close();
    else __privateSet(this, _transport, transport);
  }
  receive(frame) {
    if (__privateGet(this, _closed)) return;
    if (frame.type === "error") {
      const { code, message } = frame;
      if (!__privateGet(this, _id)) this.fail(new JumbyError(code, message));
      else this.reportError({ code, message });
      return;
    }
    if (frame.type === "welcome") {
      const reconnect = Boolean(__privateGet(this, _id));
      const hostChanged = __privateGet(this, _hostId) !== frame.hostId;
      __privateSet(this, _id, frame.roomId);
      __privateSet(this, _code, frame.code);
      __privateSet(this, _selfId, frame.selfId);
      __privateSet(this, _hostId, frame.hostId);
      __privateMethod(this, _RoomClient_instances, replacePlayers_fn).call(this, frame.players, frame.hostId);
      __privateSet(this, _state2, freezeJson(frame.state));
      __privateSet(this, _connected, true);
      if (reconnect) {
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "state", this.state, this.state);
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "players", this.players);
        if (hostChanged) __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "host", __privateGet(this, _hostId), this.isHost);
      } else {
        __privateGet(this, _resolve).call(this, this);
      }
      return;
    }
    if (!__privateGet(this, _connected)) return;
    switch (frame.type) {
      case "message":
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "message", frame.event, frame.payload, frame.fromId);
        break;
      case "state_changed":
        __privateSet(this, _state2, freezeJson(frame.state));
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "state", this.state, freezeJson(frame.patch));
        break;
      case "players_changed":
        __privateMethod(this, _RoomClient_instances, replacePlayers_fn).call(this, frame.players);
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "players", this.players);
        break;
      case "host_changed": {
        if (__privateGet(this, _hostId) === frame.hostId) break;
        __privateSet(this, _hostId, frame.hostId);
        __privateMethod(this, _RoomClient_instances, replacePlayers_fn).call(this, this.players, frame.hostId);
        __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "host", __privateGet(this, _hostId), this.isHost);
        break;
      }
    }
  }
  disconnected(reason) {
    if (__privateGet(this, _closed) || !__privateGet(this, _connected)) return;
    __privateSet(this, _connected, false);
    __privateMethod(this, _RoomClient_instances, emit_fn).call(this, "disconnect", reason);
  }
  fail(error) {
    if (__privateGet(this, _closed)) return;
    if (__privateGet(this, _id)) this.reportError({ code: error.code, message: error.message });
    __privateMethod(this, _RoomClient_instances, close_fn).call(this, error);
  }
  send(event, payload) {
    __privateMethod(this, _RoomClient_instances, send_fn).call(this, { type: "send", event, payload });
  }
  sendTo(targetId, event, payload) {
    __privateMethod(this, _RoomClient_instances, send_fn).call(this, { type: "send", event, payload, targetId });
  }
  setState(patch) {
    __privateMethod(this, _RoomClient_instances, send_fn).call(this, { type: "set_state", patch });
  }
  setPlayerState(patch) {
    __privateMethod(this, _RoomClient_instances, send_fn).call(this, { type: "set_player_state", patch });
  }
  lock() {
    __privateMethod(this, _RoomClient_instances, send_fn).call(this, { type: "lock" });
  }
  leave() {
    __privateMethod(this, _RoomClient_instances, close_fn).call(this, new JumbyError("ROOM_LEFT", "The multiplayer room was left."));
  }
  onMessage(listener) {
    return __privateMethod(this, _RoomClient_instances, on_fn).call(this, "message", listener);
  }
  onStateChange(listener) {
    return __privateMethod(this, _RoomClient_instances, on_fn).call(this, "state", listener);
  }
  onPlayersChange(listener) {
    return __privateMethod(this, _RoomClient_instances, on_fn).call(this, "players", listener);
  }
  onHostChange(listener) {
    return __privateMethod(this, _RoomClient_instances, on_fn).call(this, "host", listener);
  }
  onDisconnect(listener) {
    return __privateMethod(this, _RoomClient_instances, on_fn).call(this, "disconnect", listener);
  }
};
_id = new WeakMap();
_code = new WeakMap();
_selfId = new WeakMap();
_hostId = new WeakMap();
_players = new WeakMap();
_state2 = new WeakMap();
_events = new WeakMap();
_transport = new WeakMap();
_resolve = new WeakMap();
_reject = new WeakMap();
_closed = new WeakMap();
_connected = new WeakMap();
_RoomClient_instances = new WeakSet();
close_fn = function(error) {
  if (__privateGet(this, _closed)) return;
  __privateSet(this, _closed, true);
  __privateSet(this, _connected, false);
  __privateSet(this, _events, new EventTarget());
  if (!__privateGet(this, _id)) __privateGet(this, _reject).call(this, error);
  __privateGet(this, _transport)?.close();
  this.onClose();
};
replacePlayers_fn = function(players, hostId) {
  __privateSet(this, _players, Object.freeze(players.map(({ id: id2, displayName, avatarUrl, isHost, state: state2 }) => Object.freeze({ id: id2, displayName, avatarUrl, isHost: hostId === void 0 ? isHost : id2 === hostId, state: freezeJson(state2) }))));
};
send_fn = function(frame) {
  if (!(0, import_protocol2.isMultiplayerClientFrame)(frame)) throw new JumbyError("INVALID_MESSAGE", "Invalid multiplayer frame.");
  if (!__privateGet(this, _connected) || !__privateGet(this, _transport)) throw new JumbyError("ROOM_DISCONNECTED", "The multiplayer room is not connected.");
  const encoded = JSON.stringify(frame);
  if (new TextEncoder().encode(encoded).byteLength > 4 * 1024) {
    throw new JumbyError("MESSAGE_TOO_LARGE", "The multiplayer frame exceeds the size limit.");
  }
  __privateGet(this, _transport).send(encoded);
};
on_fn = function(type, listener) {
  if (__privateGet(this, _closed)) return () => {
  };
  const events = __privateGet(this, _events);
  const handle = (event) => listener(...event.detail);
  events.addEventListener(type, handle);
  return () => events.removeEventListener(type, handle);
};
emit_fn = function(type, ...args) {
  __privateGet(this, _events).dispatchEvent(new CustomEvent(type, { detail: args }));
};

// src/multiplayer-local.ts
var discoveryMs = 75;
var joinTimeoutMs = 500;
var codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function localChannel(gameId) {
  return new BroadcastChannel(`jumby:multiplayer:v1:${gameId}`);
}
function id() {
  return globalThis.crypto.randomUUID();
}
function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (part) => codeAlphabet[part % codeAlphabet.length]).join("");
}
function player(playerId, isHost) {
  return { id: playerId, displayName: "Local Player", avatarUrl: null, isHost, state: {} };
}
function discoverRooms(gameId) {
  const channel = localChannel(gameId);
  const requestId = id();
  const rooms = /* @__PURE__ */ new Map();
  let finish;
  const result = new Promise((resolve) => {
    finish = () => {
      clearTimeout(timer);
      channel.close();
      resolve([...rooms.values()]);
    };
    channel.onmessage = ({ data }) => {
      if (data?.type === "listing" && data.requestId === requestId) rooms.set(data.listing.id, data.listing);
    };
    const timer = setTimeout(finish, discoveryMs);
    channel.postMessage({ type: "discover", requestId });
  });
  return { result, cancel: finish };
}
function createLocalRoom(options) {
  return {
    id: id(),
    code: newCode(),
    maxPlayers: options.maxPlayers ?? 4,
    isPublic: options.isPublic ?? false,
    metadata: structuredClone(options.metadata ?? {}),
    locked: false,
    players: [],
    state: {}
  };
}
function connectLocalRoom(room, gameId, entry) {
  const channel = localChannel(gameId);
  const selfId = id();
  let roomId;
  let hostId;
  let hosted;
  let timer;
  function post(message) {
    channel.postMessage(message);
  }
  function sendServer(frame, targetId) {
    if (!roomId) return;
    post({ type: "server", roomId, hostId: selfId, frame, targetId });
    if (targetId === void 0 || targetId === selfId) room.receive(frame);
  }
  function welcome(snapshot, targetId) {
    sendServer({
      type: "welcome",
      roomId: snapshot.id,
      code: snapshot.code,
      selfId: targetId,
      hostId: selfId,
      players: snapshot.players,
      state: snapshot.state
    }, targetId);
  }
  function addPlayer(playerId) {
    if (!hosted) return;
    if (hosted.locked || hosted.players.length >= hosted.maxPlayers) {
      sendServer(hosted.locked ? { type: "error", code: "ROOM_LOCKED", message: "The multiplayer room is locked." } : { type: "error", code: "ROOM_FULL", message: "The multiplayer room is full." }, playerId);
      return;
    }
    hosted.players = [...hosted.players, player(playerId, false)];
    welcome(hosted, playerId);
    sendServer({ type: "players_changed", players: hosted.players });
  }
  function clientFrame(playerId, frame) {
    const snapshot = hosted;
    if (!snapshot?.players.some(({ id: id2 }) => id2 === playerId)) return;
    switch (frame.type) {
      case "send": {
        const message = { type: "message", event: frame.event, payload: frame.payload, fromId: playerId };
        for (const recipient of snapshot.players) {
          if (frame.targetId === void 0 ? recipient.id !== playerId : recipient.id === frame.targetId) {
            sendServer(message, recipient.id);
          }
        }
        break;
      }
      case "set_state": {
        const state2 = { ...snapshot.state, ...frame.patch };
        if (!fitsStateLimit(state2)) {
          sendServer({ type: "error", code: "STATE_TOO_LARGE", message: "The multiplayer room state exceeds 32 KB." }, playerId);
          break;
        }
        snapshot.state = state2;
        sendServer({ type: "state_changed", state: state2, patch: frame.patch });
        break;
      }
      case "set_player_state":
        snapshot.players = snapshot.players.map((entry2) => entry2.id === playerId ? { ...entry2, state: { ...entry2.state, ...frame.patch } } : entry2);
        sendServer({ type: "players_changed", players: snapshot.players });
        break;
      case "lock":
        snapshot.locked = true;
        break;
      case "ping":
        sendServer({ type: "pong" }, playerId);
        break;
    }
  }
  function leave() {
    room.leave();
  }
  room.attach({
    send(encoded) {
      const frame = JSON.parse(encoded);
      if (hosted) clientFrame(selfId, frame);
      else if (roomId) post({ type: "client", roomId, playerId: selfId, frame });
    },
    close() {
      clearTimeout(timer);
      window.removeEventListener("pagehide", leave);
      if (hosted) {
        const remaining = hosted.players.filter(({ id: id2 }) => id2 !== selfId);
        if (remaining.length) {
          post({
            type: "handoff",
            hostId: selfId,
            snapshot: { ...hosted, players: remaining.map((entry2, index) => ({ ...entry2, isHost: index === 0 })) }
          });
        }
        hosted = void 0;
      } else if (roomId) {
        post({ type: "leave", roomId, playerId: selfId });
      }
      channel.close();
    }
  });
  window.addEventListener("pagehide", leave);
  channel.onmessage = ({ data }) => {
    switch (data?.type) {
      case "discover":
        if (hosted?.isPublic && !hosted.locked && hosted.players.length < hosted.maxPlayers) {
          const { id: id2, code, players, maxPlayers, metadata } = hosted;
          post({ type: "listing", requestId: data.requestId, listing: { id: id2, code, playerCount: players.length, maxPlayers, metadata } });
        }
        break;
      case "join":
        if (hosted && (data.codeOrRoomId === hosted.id || data.codeOrRoomId.toUpperCase() === hosted.code)) {
          addPlayer(data.playerId);
        }
        break;
      case "leave":
        if (hosted && data.roomId === roomId && hosted.players.some(({ id: id2 }) => id2 === data.playerId)) {
          hosted.players = hosted.players.filter(({ id: id2 }) => id2 !== data.playerId);
          sendServer({ type: "players_changed", players: hosted.players });
        }
        break;
      case "client":
        if (hosted && data.roomId === roomId && (0, import_protocol3.isMultiplayerClientFrame)(data.frame)) clientFrame(data.playerId, data.frame);
        break;
      case "server": {
        if (data.targetId !== void 0 && data.targetId !== selfId || !(0, import_protocol3.isMultiplayerServerFrame)(data.frame)) break;
        if (!roomId) {
          if (data.targetId !== selfId) break;
          if (data.frame.type === "welcome" && data.frame.selfId === selfId) {
            roomId = data.frame.roomId;
            hostId = data.frame.hostId;
            clearTimeout(timer);
          } else if (data.frame.type !== "error") {
            break;
          }
        } else if (data.roomId !== roomId || data.hostId !== hostId || data.frame.type === "welcome") {
          break;
        }
        room.receive(data.frame);
        break;
      }
      case "handoff": {
        if (!roomId || data.snapshot.id !== roomId || data.hostId !== hostId) break;
        const nextHost = data.snapshot.players[0];
        if (!nextHost) break;
        hostId = nextHost.id;
        if (hostId === selfId) hosted = data.snapshot;
        room.receive({ type: "players_changed", players: data.snapshot.players });
        room.receive({ type: "host_changed", hostId });
        break;
      }
    }
  };
  if ("create" in entry) {
    hosted = entry.create;
    roomId = hosted.id;
    hostId = selfId;
    hosted.players = [player(selfId, true)];
    welcome(hosted, selfId);
  } else {
    timer = setTimeout(() => room.fail(new JumbyError("ROOM_NOT_FOUND", "No local multiplayer room matched the code or ID.")), joinTimeoutMs);
    post({ type: "join", codeOrRoomId: entry.join, playerId: selfId });
  }
}

// src/multiplayer-socket.ts
var import_protocol4 = require("@jumby/protocol");
var reconnectWindow = 1e4;
var attemptTimeout = 2500;
var pingInterval = 15e3;
var pongTimeout = 5e3;
function connectRoom(room, ticket) {
  const url = new URL(ticket.wsUrl);
  url.searchParams.set("token", ticket.token);
  let closed = false;
  let welcomed = false;
  let socket;
  let timer;
  let heartbeat;
  let pongTimer;
  let deadline = Date.now() + reconnectWindow;
  let delay = 250;
  function retire() {
    clearTimeout(timer);
    clearInterval(heartbeat);
    clearTimeout(pongTimer);
    pongTimer = void 0;
    const current = socket;
    socket = void 0;
    if (current) {
      current.onmessage = current.onclose = current.onerror = null;
      current.close();
    }
  }
  function lost(reason) {
    if (closed) return;
    retire();
    if (welcomed) {
      welcomed = false;
      deadline = Date.now() + reconnectWindow;
      delay = 250;
      room.disconnected(reason);
    }
    if (closed) return;
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      room.fail(new JumbyError("ROOM_CONNECTION_FAILED", "Could not connect to the multiplayer room."));
      return;
    }
    timer = setTimeout(connect, Math.min(delay, remaining));
    delay = Math.min(delay * 2, 2e3);
  }
  function connect() {
    if (closed) return;
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      lost("Connection timed out.");
      return;
    }
    let current;
    try {
      current = new WebSocket(url.href);
    } catch {
      lost("Could not open the multiplayer WebSocket.");
      return;
    }
    socket = current;
    timer = setTimeout(() => lost("Room welcome timed out."), Math.min(attemptTimeout, remaining));
    current.onerror = () => {
      if (socket === current) lost("Multiplayer WebSocket error.");
    };
    current.onclose = ({ reason }) => {
      if (socket === current) lost(reason || "Multiplayer WebSocket closed.");
    };
    current.onmessage = ({ data }) => {
      if (socket !== current || typeof data !== "string") return;
      let frame;
      try {
        frame = JSON.parse(data);
      } catch {
        return;
      }
      if (!(0, import_protocol4.isMultiplayerServerFrame)(frame)) return;
      if (frame.type === "welcome") {
        if (welcomed || frame.roomId !== ticket.roomId || frame.selfId !== ticket.playerId || frame.code !== ticket.code) return;
        welcomed = true;
        clearTimeout(timer);
        heartbeat = setInterval(() => {
          try {
            current.send(JSON.stringify({ type: "ping" }));
            pongTimer = setTimeout(() => lost("Multiplayer heartbeat timed out."), pongTimeout);
          } catch {
            lost("Could not send a multiplayer heartbeat.");
          }
        }, pingInterval);
      } else if (!welcomed && frame.type === "error") {
        room.fail(new JumbyError(frame.code, frame.message));
        return;
      } else if (!welcomed) {
        return;
      } else if (frame.type === "pong") {
        clearTimeout(pongTimer);
        pongTimer = void 0;
      }
      room.receive(frame);
    };
  }
  room.attach({
    send(encoded) {
      try {
        if (!socket || socket.readyState !== WebSocket.OPEN) throw new Error();
        socket.send(encoded);
      } catch {
        lost("Could not send a multiplayer frame.");
        throw new JumbyError("ROOM_DISCONNECTED", "The multiplayer room is not connected.");
      }
    },
    close() {
      closed = true;
      retire();
    }
  });
  if (typeof WebSocket === "undefined") {
    room.fail(new JumbyError("UNAVAILABLE", "This environment does not support WebSocket multiplayer."));
  } else {
    connect();
  }
}

// src/multiplayer.ts
function createMultiplayer(sdk, optional, reportError) {
  const rooms = /* @__PURE__ */ new Set();
  const discoveries = /* @__PURE__ */ new Set();
  let disposed = false;
  function newRoom(shareUrl, connect) {
    const room = new RoomClient(shareUrl, () => rooms.delete(room), reportError);
    rooms.add(room);
    try {
      connect(room);
    } catch {
      room.fail(new JumbyError("ROOM_CONNECTION_FAILED", "Could not open the multiplayer room."));
    }
    return room.ready;
  }
  function openRemote(ticket) {
    return disposed || !ticket ? null : newRoom(ticket.shareUrl, (room) => connectRoom(room, ticket));
  }
  function localGame() {
    return !disposed && sdk.mode === "standalone" && typeof window !== "undefined" && typeof BroadcastChannel !== "undefined" ? sdk.gameId : void 0;
  }
  function openLocal(gameId, entry) {
    const url = new URL(window.location.href);
    return newRoom((code) => {
      url.searchParams.set("room", code);
      return url.href;
    }, (room) => connectLocalRoom(room, gameId, entry));
  }
  async function listLocal(gameId) {
    const discovery = discoverRooms(gameId);
    discoveries.add(discovery);
    try {
      return await discovery.result;
    } finally {
      discoveries.delete(discovery);
    }
  }
  const api = {
    async createRoom(options = {}) {
      if (!(0, import_protocol5.isMultiplayerCreateRoomOptions)(options)) throw new JumbyError("INVALID_MESSAGE", "Invalid multiplayer room options.");
      const gameId = localGame();
      if (gameId) return openLocal(gameId, { create: createLocalRoom(options) });
      const { maxPlayers, isPublic, metadata } = options;
      return openRemote(await optional("multiplayer.createRoom", { maxPlayers, isPublic, metadata }));
    },
    async joinRoom(codeOrRoomId) {
      if (typeof codeOrRoomId !== "string" || !codeOrRoomId.trim()) {
        throw new JumbyError("INVALID_MESSAGE", "A multiplayer room code or ID is required.");
      }
      const gameId = localGame();
      if (gameId) return openLocal(gameId, { join: codeOrRoomId.trim() });
      return openRemote(await optional("multiplayer.joinRoom", { codeOrRoomId }));
    },
    async quickMatch(options = {}) {
      if (!(0, import_protocol5.isMultiplayerMatchOptions)(options)) throw new JumbyError("INVALID_MESSAGE", "Invalid multiplayer match options.");
      const { maxPlayers, metadata, mode } = options;
      if (mode !== void 0 && typeof mode !== "string") throw new JumbyError("INVALID_MESSAGE", "Invalid multiplayer match mode.");
      const params = { maxPlayers, metadata: mode === void 0 ? metadata : { mode, ...metadata } };
      const gameId = localGame();
      if (!gameId) return openRemote(await optional("multiplayer.quickMatch", params));
      for (const { id: id2 } of await listLocal(gameId)) {
        if (disposed) return null;
        try {
          return await openLocal(gameId, { join: id2 });
        } catch (error) {
          if (!(error instanceof JumbyError) || !["ROOM_FULL", "ROOM_LOCKED", "ROOM_NOT_FOUND"].includes(error.code)) throw error;
        }
      }
      return disposed ? null : openLocal(gameId, { create: createLocalRoom({ ...params, isPublic: true }) });
    },
    async listRooms() {
      const gameId = localGame();
      return gameId ? listLocal(gameId) : (await optional("multiplayer.listRooms", null))?.rooms ?? [];
    }
  };
  return {
    api,
    dispose() {
      disposed = true;
      for (const discovery of discoveries) discovery.cancel();
      for (const room of rooms) room.leave();
    }
  };
}

// src/save.ts
var import_protocol6 = require("@jumby/protocol");
var import_fflate = require("fflate");
var MAX_COMPRESSED_SAVE_BYTES = 1e6;
var memory = /* @__PURE__ */ new Map();
var queues = /* @__PURE__ */ new Map();
var memoryOnly = /* @__PURE__ */ new Set();
var empty = () => /* @__PURE__ */ Object.create(null);
function serialize(key2, action) {
  const next = (queues.get(key2) ?? Promise.resolve()).then(action);
  const done = next.catch(() => {
  });
  queues.set(key2, done);
  void done.then(() => {
    if (queues.get(key2) === done) queues.delete(key2);
  });
  return next;
}
function checkKey(key2) {
  if (typeof key2 !== "string" || !key2.trim()) throw new JumbyError("INVALID_SAVE_KEY", "A save key is required.");
}
function encodeValue(value) {
  if (!(0, import_protocol6.isJsonValue)(value)) throw new JumbyError("INVALID_SAVE_VALUE", "Save values must be JSON-compatible.");
  const json = JSON.stringify(value);
  if ((0, import_fflate.gzipSync)((0, import_fflate.strToU8)(json)).length > MAX_COMPRESSED_SAVE_BYTES) {
    throw new JumbyError("SAVE_TOO_LARGE", "A saved value cannot exceed 1 MB when compressed.");
  }
  return JSON.parse(json);
}
function readLocal(scope) {
  if (memoryOnly.has(scope) || typeof window === "undefined") return memory.get(scope) ?? empty();
  try {
    const json = window.localStorage.getItem(scope);
    if (json !== null) {
      const data = JSON.parse(json);
      if ((0, import_protocol6.isSaveEntries)(data)) return Object.assign(empty(), data);
    }
    return empty();
  } catch {
    memoryOnly.add(scope);
  }
  return memory.get(scope) ?? empty();
}
function writeLocal(scope, entries) {
  memory.set(scope, entries);
  if (memoryOnly.has(scope)) return;
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(scope, JSON.stringify(entries));
  } catch {
    memoryOnly.add(scope);
  }
}
function createSave(sdk) {
  let version2 = 1;
  let migrate;
  let localOnly = false;
  let remoteActive = false;
  const configure = (options) => {
    const candidate = options?.schemaVersion ?? 1;
    if (!(0, import_protocol6.isSchemaVersion)(candidate)) throw new JumbyError("INVALID_SAVE_VERSION", "Save schemaVersion must be a positive integer.");
    version2 = candidate;
    migrate = options?.migrate;
    localOnly = false;
    remoteActive = false;
  };
  const scope = () => {
    if (!sdk.gameId) throw new JumbyError("NOT_INITIALIZED", "Initialize the SDK before accessing saves.");
    return `jumby:save:${JSON.stringify([sdk.gameId, sdk.session?.profile?.playerId ?? sdk.session?.player?.id ?? null])}`;
  };
  const useShell = () => !localOnly && ["save.get", "save.set", "save.delete", "save.getAll"].every((method) => sdk.hasCapability(method));
  async function store(remote, local) {
    if (useShell()) {
      try {
        const result = await remote();
        remoteActive = true;
        return result;
      } catch (error) {
        if (remoteActive || !(error instanceof JumbyError) || !["UNAVAILABLE", "NOT_IMPLEMENTED", "UNSUPPORTED_CAPABILITY"].includes(error.code)) throw error;
        localOnly = true;
      }
    }
    return local();
  }
  const read = async (namespace, key2) => {
    return store(async () => {
      const result = await sdk.request("save.get", { key: key2 });
      return result.found ? { value: result.value, schemaVersion: result.schemaVersion ?? 1 } : void 0;
    }, () => readLocal(namespace)[key2]);
  };
  const write = async (namespace, key2, value) => {
    if (scope() !== namespace) throw new JumbyError("SAVE_SCOPE_CHANGED", "The active save session changed.");
    const safe = encodeValue(value);
    await store(async () => {
      await sdk.request("save.set", { key: key2, value: safe, schemaVersion: version2 });
    }, () => writeLocal(namespace, Object.assign(empty(), readLocal(namespace), { [key2]: { value: safe, schemaVersion: version2 } })));
  };
  const current = async (namespace, key2, entry) => {
    if (!entry) return void 0;
    const value = JSON.parse(JSON.stringify(entry.value));
    if (entry.schemaVersion >= version2 || !migrate) return value;
    const updated = await migrate(value, entry.schemaVersion, version2);
    await write(namespace, key2, updated);
    return updated;
  };
  const run = async (action) => {
    const namespace = scope();
    return serialize(namespace, () => {
      if (scope() !== namespace) throw new JumbyError("SAVE_SCOPE_CHANGED", "The active save session changed.");
      return action(namespace);
    });
  };
  const api = {
    async get(key2) {
      checkKey(key2);
      return run(async (namespace) => current(namespace, key2, await read(namespace, key2)));
    },
    async set(key2, value) {
      checkKey(key2);
      return run((namespace) => write(namespace, key2, value));
    },
    async delete(key2) {
      checkKey(key2);
      return run((namespace) => store(async () => {
        await sdk.request("save.delete", { key: key2 });
      }, () => {
        const entries = Object.assign(empty(), readLocal(namespace));
        delete entries[key2];
        writeLocal(namespace, entries);
      }));
    },
    async getAll() {
      return run(async (namespace) => {
        const entries = await store(() => sdk.request("save.getAll", null), () => readLocal(namespace));
        const values = [];
        for (const [key2, entry] of Object.entries(entries)) {
          const value = await current(namespace, key2, entry);
          if (value !== void 0) values.push([key2, value]);
        }
        return Object.fromEntries(values);
      });
    }
  };
  const update = (key2, mutate) => run(async (namespace) => {
    const entry = await read(namespace, key2);
    const value = entry ? JSON.parse(JSON.stringify(entry.value)) : void 0;
    const updated = mutate(value);
    if (updated.value !== void 0) await write(namespace, key2, updated.value);
    return updated.result;
  });
  return { api, configure, update };
}

// src/modules.ts
function profile({ playerId, displayName, avatarUrl }) {
  return { playerId, displayName, avatarUrl };
}
function leaderboardEntry({ rank, score, player: player2 }) {
  return { rank, score, player: profile(player2) };
}
function isUnavailable(error) {
  return error instanceof JumbyError && (error.code === "TIMEOUT" || error.code === "SEND_FAILED" || error.code === "UNAVAILABLE" || error.code === "UNSUPPORTED_CAPABILITY" || error.code === "NOT_IMPLEMENTED");
}
function createModules(sdk, reportError) {
  const saves = createSave(sdk);
  async function optional(method, params, options) {
    if (!sdk.hasCapability(method)) return void 0;
    try {
      return await sdk.request(method, params, options);
    } catch (error) {
      if (!isUnavailable(error)) throw error;
      return void 0;
    }
  }
  const track = async (name, properties) => {
    await optional("analytics.track", { name, properties });
  };
  const analytics = {
    track,
    levelStart: (level, properties) => track("level_start", { ...properties, level }),
    levelComplete: (level, properties) => track("level_complete", { ...properties, level }),
    levelFail: (level, properties) => track("level_fail", { ...properties, level }),
    currencyChange: (currency, delta, properties) => track("currency_change", { ...properties, currency, delta }),
    itemUsed: (itemId, properties) => track("item_used", { ...properties, itemId })
  };
  const ads = {
    isAvailable(kind) {
      return kind !== "rewarded" && sdk.hasCapability("ads.showCommercial") || kind !== "commercial" && sdk.hasCapability("ads.showRewarded");
    },
    async showCommercial({ onStart } = {}) {
      const result = await optional("ads.showCommercial", null, { onStart, timeoutMs: 12e4 });
      return { completed: result?.completed ?? false };
    },
    async showRewarded({ placement, onStart } = {}) {
      const result = await optional("ads.showRewarded", placement === void 0 ? null : { placement }, { onStart, timeoutMs: 12e4 });
      return { completed: result?.completed ?? false };
    }
  };
  const player2 = {
    async login() {
      if (sdk.session?.profile) return true;
      const result = await optional("player.login", null, { timeoutMs: 12e4 });
      if (result?.signedIn && typeof window !== "undefined") window.location.reload();
      return result?.signedIn ?? false;
    },
    async getProfile() {
      const result = await optional("player.getProfile", null);
      const resolved = result === void 0 ? sdk.session?.profile : result;
      return resolved ? profile(resolved) : null;
    }
  };
  const share = {
    async createUrl(params = {}) {
      const result = await optional("share.createUrl", { params });
      if (result) return result.url;
      if (sdk.mode !== "standalone" || typeof window === "undefined") return null;
      const url = new URL(window.location.href);
      for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
      return url.href;
    },
    async getParam(name) {
      const result = await optional("share.getParam", { name });
      if (result) return result.value;
      return sdk.mode === "standalone" && typeof window !== "undefined" ? new URLSearchParams(window.location.search).get(name) : null;
    }
  };
  const leaderboards = {
    async submitScore(leaderboardId, score, periodKey) {
      return await optional("leaderboards.submitScore", { leaderboardId, score, periodKey }) === null;
    },
    async getTopScores(leaderboardId, options = {}) {
      const result = await optional("leaderboards.getTopScores", { ...options, leaderboardId });
      return result?.map(leaderboardEntry) ?? [];
    },
    async getPlayerRank(leaderboardId, periodKey) {
      const result = await optional("leaderboards.getPlayerRank", { leaderboardId, periodKey });
      return result ? leaderboardEntry(result) : null;
    }
  };
  const multiplayer = createMultiplayer(sdk, optional, reportError);
  return {
    configureSave: saves.configure,
    save: saves.api,
    economy: createEconomy(saves, track),
    analytics,
    ads,
    player: player2,
    share,
    leaderboards,
    multiplayer: multiplayer.api,
    dispose: multiplayer.dispose
  };
}

// src/index.ts
var SDK_VERSION = version;
var DEFAULT_SHELL_ORIGIN = "https://jumby.gg";
var DEFAULT_TIMEOUT_MS = 5e3;
var envelope = { channel: import_protocol7.BRIDGE_CHANNEL, protocolVersion: import_protocol7.PROTOCOL_VERSION };
function validateOrigin(origin) {
  try {
    const url = new URL(origin);
    if ((url.protocol === "https:" || url.protocol === "http:") && url.origin === origin) return origin;
  } catch {
  }
  throw new JumbyError("INVALID_ORIGIN", "shellOrigin must be an exact HTTP(S) origin.");
}
function publicSession({ gameId, sessionId, locale, player: player2, profile: profile2 }) {
  return Object.freeze({
    gameId,
    sessionId,
    ...locale === void 0 ? {} : { locale },
    ...profile2 === void 0 ? {} : { profile: Object.freeze({
      playerId: profile2.playerId,
      displayName: profile2.displayName,
      avatarUrl: profile2.avatarUrl
    }) },
    ...player2 === void 0 ? {} : {
      player: Object.freeze({
        id: player2.id,
        ...player2.displayName === void 0 ? {} : { displayName: player2.displayName }
      })
    }
  });
}
function fromBridgeError({ code, message }) {
  return new JumbyError(code, message);
}
var _events2, _pending, _handshake, _session, _capabilities, _connection, _disposed, _unlockScroll, _muted, _shellPaused, _lifecycle, _modules, _receive, _Jumby_instances, post_fn, sendError_fn, requestId_fn, requireSession_fn, disconnect_fn, dispatch_fn;
var Jumby = class {
  constructor() {
    __privateAdd(this, _Jumby_instances);
    __privateAdd(this, _events2, new EventTarget());
    __privateAdd(this, _pending, /* @__PURE__ */ new Map());
    __privateAdd(this, _handshake);
    __privateAdd(this, _session);
    __privateAdd(this, _capabilities, Object.freeze([]));
    __privateAdd(this, _connection);
    __privateAdd(this, _disposed, false);
    __privateAdd(this, _unlockScroll);
    __privateAdd(this, _muted);
    __privateAdd(this, _shellPaused, false);
    __privateAdd(this, _lifecycle, new Lifecycle());
    __privateAdd(this, _modules, createModules(this, (error) => __privateMethod(this, _Jumby_instances, dispatch_fn).call(this, { type: "game.error", error })));
    this.save = __privateGet(this, _modules).save;
    this.economy = __privateGet(this, _modules).economy;
    this.analytics = __privateGet(this, _modules).analytics;
    this.ads = __privateGet(this, _modules).ads;
    this.player = __privateGet(this, _modules).player;
    this.share = __privateGet(this, _modules).share;
    this.leaderboards = __privateGet(this, _modules).leaderboards;
    this.multiplayer = __privateGet(this, _modules).multiplayer;
    __privateAdd(this, _receive, (event) => {
      const connection = __privateGet(this, _connection);
      if (!connection || event.origin !== connection.origin || event.source !== connection.parent) return;
      const message = event.data;
      if (!(0, import_protocol7.isShellToGameMessage)(message)) return;
      if (message.type === "shell.initialize.result") {
        if (__privateGet(this, _handshake)?.requestId === message.requestId) __privateGet(this, _handshake).receive(message);
        return;
      }
      if (message.sessionId !== __privateGet(this, _session)?.sessionId) return;
      if (message.type === "shell.lifecycle") {
        const control = message.event;
        if (control.type === "game.audioMute") {
          if (control.muted === __privateGet(this, _muted)) return;
          __privateSet(this, _muted, control.muted);
        } else if (control.type === "game.pause" || control.type === "game.resume") {
          const paused = control.type === "game.pause";
          if (paused === __privateGet(this, _shellPaused)) return;
          __privateSet(this, _shellPaused, paused);
        }
        __privateMethod(this, _Jumby_instances, dispatch_fn).call(this, control);
      } else {
        const request = __privateGet(this, _pending).get(message.requestId);
        if (request?.method !== message.method) return;
        if (message.type === "shell.request.progress") request.started();
        else request.receive(message);
      }
    });
  }
  get mode() {
    return __privateGet(this, _session) ? __privateGet(this, _connection) ? "shell" : "standalone" : void 0;
  }
  get gameId() {
    return __privateGet(this, _session)?.gameId;
  }
  get session() {
    return __privateGet(this, _session);
  }
  get capabilities() {
    return __privateGet(this, _capabilities);
  }
  hasCapability(capability) {
    return __privateGet(this, _capabilities).includes(capability);
  }
  async initialize(options) {
    try {
      if (__privateGet(this, _disposed)) throw new JumbyError("DISPOSED", "This SDK instance has been disposed.");
      if (__privateGet(this, _connection) || __privateGet(this, _session)) throw new JumbyError("ALREADY_INITIALIZED", "This SDK instance is already connecting or connected.");
      if (typeof options.gameId !== "string" || !options.gameId.trim()) {
        throw new JumbyError("INVALID_GAME_ID", "A game ID is required.");
      }
      const origin = validateOrigin(options.shellOrigin ?? DEFAULT_SHELL_ORIGIN);
      const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
      if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647) {
        throw new JumbyError("INVALID_TIMEOUT", "timeoutMs must be a positive 32-bit integer.");
      }
      __privateGet(this, _modules).configureSave(options.save);
      if (typeof window === "undefined" || window.parent === window) {
        __privateSet(this, _session, Object.freeze({ gameId: options.gameId, sessionId: `local:${options.gameId}` }));
        return __privateGet(this, _session);
      }
      const frame = window;
      const requestId = __privateMethod(this, _Jumby_instances, requestId_fn).call(this, frame);
      const { gameId } = options;
      __privateSet(this, _connection, { frame, parent: frame.parent, origin, timeoutMs });
      frame.addEventListener("message", __privateGet(this, _receive));
      return await new Promise((resolve, reject) => {
        const finish = () => {
          frame.clearTimeout(timer);
          __privateSet(this, _handshake, void 0);
        };
        const fail = (error) => {
          finish();
          __privateMethod(this, _Jumby_instances, disconnect_fn).call(this);
          reject(error);
        };
        const timer = frame.setTimeout(() => fail(new JumbyError("TIMEOUT", "The Jumby shell did not complete initialization.")), timeoutMs);
        __privateSet(this, _handshake, {
          requestId,
          reject: fail,
          receive: (message) => {
            if (!message.ok) return fail(fromBridgeError(message.error));
            if (message.session.gameId !== gameId) {
              return fail(new JumbyError("GAME_MISMATCH", "The Jumby shell returned a different game ID."));
            }
            finish();
            __privateSet(this, _session, publicSession(message.session));
            __privateSet(this, _capabilities, Object.freeze([...new Set(message.capabilities)]));
            __privateSet(this, _unlockScroll, lockFrameScroll(frame));
            resolve(__privateGet(this, _session));
          }
        });
        try {
          __privateMethod(this, _Jumby_instances, post_fn).call(this, { ...envelope, type: "sdk.initialize", requestId, gameId, sdkVersion: SDK_VERSION });
        } catch (error) {
          fail(__privateMethod(this, _Jumby_instances, sendError_fn).call(this, error));
        }
      });
    } catch (error) {
      if (!__privateGet(this, _disposed) && error instanceof JumbyError) {
        __privateMethod(this, _Jumby_instances, dispatch_fn).call(this, { type: "game.error", error: { code: error.code, message: error.message } });
      }
      throw error;
    }
  }
  on(type, listener) {
    const handle = (event) => listener(event.detail);
    __privateGet(this, _events2).addEventListener(type, handle);
    return () => __privateGet(this, _events2).removeEventListener(type, handle);
  }
  loadingStart() {
    this.report({ type: "game.loadingStart" });
  }
  loadingProgress(progress) {
    this.report({ type: "game.loadingProgress", progress });
  }
  loadingFinished() {
    this.report({ type: "game.loadingFinished" });
  }
  ready() {
    this.report({ type: "game.ready" });
  }
  start() {
    this.report({ type: "game.start" });
  }
  pause() {
    this.report({ type: "game.pause" });
  }
  resume() {
    this.report({ type: "game.resume" });
  }
  over() {
    this.report({ type: "game.over" });
  }
  restart() {
    this.report({ type: "game.restart" });
  }
  error(error) {
    this.report({ type: "game.error", error });
  }
  report(event) {
    const { sessionId } = __privateMethod(this, _Jumby_instances, requireSession_fn).call(this);
    const message = { ...envelope, type: "sdk.lifecycle", sessionId, event };
    if (!(0, import_protocol7.isGameToShellMessage)(message)) throw new JumbyError("INVALID_MESSAGE", "Invalid Jumby lifecycle event.");
    __privateGet(this, _lifecycle).advance(event, () => {
      if (__privateGet(this, _connection)) __privateMethod(this, _Jumby_instances, post_fn).call(this, message);
    });
    __privateMethod(this, _Jumby_instances, dispatch_fn).call(this, event);
  }
  use(module2) {
    return module2.create(this);
  }
  async request(method, params, options) {
    const { sessionId } = __privateMethod(this, _Jumby_instances, requireSession_fn).call(this);
    if (!this.hasCapability(method)) {
      throw new JumbyError("UNSUPPORTED_CAPABILITY", `The Jumby shell has not granted ${method}.`);
    }
    const connection = __privateGet(this, _connection);
    if (!connection) throw new JumbyError("RUNTIME_UNAVAILABLE", "The Jumby shell is not connected.");
    const { frame } = connection;
    const timeoutMs = options?.timeoutMs === void 0 ? connection.timeoutMs : Math.max(connection.timeoutMs, options.timeoutMs);
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs > 2147483647) {
      throw new JumbyError("INVALID_TIMEOUT", "Request timeout must be a positive 32-bit integer.");
    }
    const requestId = __privateMethod(this, _Jumby_instances, requestId_fn).call(this, frame);
    return new Promise((resolve, reject) => {
      const finish = () => {
        frame.clearTimeout(timer);
        __privateGet(this, _pending).delete(requestId);
      };
      const fail = (error) => {
        finish();
        reject(error);
      };
      const timer = frame.setTimeout(() => fail(new JumbyError("TIMEOUT", `The Jumby shell did not respond to ${method}.`)), timeoutMs);
      let started = false;
      __privateGet(this, _pending).set(requestId, {
        method,
        reject: fail,
        started: () => {
          if (started) return;
          started = true;
          try {
            options?.onStart?.();
          } catch {
            __privateMethod(this, _Jumby_instances, dispatch_fn).call(this, { type: "game.error", error: { code: "CALLBACK_FAILED", message: "The ad onStart callback threw." } });
          }
        },
        receive: (message) => {
          if (!message.ok) return fail(fromBridgeError(message.error));
          finish();
          resolve(message.result);
        }
      });
      try {
        __privateMethod(this, _Jumby_instances, post_fn).call(this, { ...envelope, type: "sdk.request", requestId, sessionId, method, params });
      } catch (error) {
        fail(__privateMethod(this, _Jumby_instances, sendError_fn).call(this, error));
      }
    });
  }
  dispose() {
    if (__privateGet(this, _disposed)) return;
    __privateSet(this, _disposed, true);
    __privateGet(this, _modules).dispose();
    const error = new JumbyError("DISPOSED", "This SDK instance has been disposed.");
    __privateGet(this, _handshake)?.reject(error);
    for (const request of __privateGet(this, _pending).values()) request.reject(error);
    __privateMethod(this, _Jumby_instances, disconnect_fn).call(this);
    __privateSet(this, _session, void 0);
    __privateSet(this, _capabilities, Object.freeze([]));
  }
};
_events2 = new WeakMap();
_pending = new WeakMap();
_handshake = new WeakMap();
_session = new WeakMap();
_capabilities = new WeakMap();
_connection = new WeakMap();
_disposed = new WeakMap();
_unlockScroll = new WeakMap();
_muted = new WeakMap();
_shellPaused = new WeakMap();
_lifecycle = new WeakMap();
_modules = new WeakMap();
_receive = new WeakMap();
_Jumby_instances = new WeakSet();
post_fn = function(message) {
  const connection = __privateGet(this, _connection);
  if (!connection) throw new JumbyError("RUNTIME_UNAVAILABLE", "The Jumby shell is not connected.");
  if (!(0, import_protocol7.isGameToShellMessage)(message)) throw new JumbyError("INVALID_MESSAGE", "Invalid Jumby bridge message.");
  try {
    connection.parent.postMessage(message, connection.origin);
  } catch (error) {
    throw __privateMethod(this, _Jumby_instances, sendError_fn).call(this, error);
  }
};
sendError_fn = function(error) {
  return error instanceof JumbyError ? error : new JumbyError("SEND_FAILED", "Could not send a message to the Jumby shell.");
};
requestId_fn = function(frame) {
  return Array.from(frame.crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
};
requireSession_fn = function() {
  if (__privateGet(this, _disposed)) throw new JumbyError("DISPOSED", "This SDK instance has been disposed.");
  if (!__privateGet(this, _session)) throw new JumbyError("NOT_INITIALIZED", "Initialize the SDK before reporting events or making requests.");
  return __privateGet(this, _session);
};
disconnect_fn = function() {
  var _a;
  (_a = __privateGet(this, _unlockScroll)) == null ? void 0 : _a.call(this);
  __privateSet(this, _unlockScroll, void 0);
  __privateGet(this, _connection)?.frame.removeEventListener("message", __privateGet(this, _receive));
  __privateSet(this, _connection, void 0);
};
dispatch_fn = function(event) {
  __privateGet(this, _events2).dispatchEvent(new CustomEvent(event.type, { detail: event }));
};
var jumby = new Jumby();
var index_default = jumby;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DEFAULT_SHELL_ORIGIN,
  Jumby,
  JumbyError,
  SDK_VERSION,
  jumby
});
