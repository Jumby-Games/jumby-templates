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
var import_protocol3 = require("@jumby/protocol");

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
function validateId(id) {
  if (typeof id !== "string" || !id.trim()) throw new JumbyError("INVALID_ECONOMY_ID", "An economy identifier is required.");
}
function count(values, id) {
  return Object.prototype.hasOwnProperty.call(values, id) ? values[id] : 0;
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

// src/save.ts
var import_protocol2 = require("@jumby/protocol");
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
  if (!(0, import_protocol2.isJsonValue)(value)) throw new JumbyError("INVALID_SAVE_VALUE", "Save values must be JSON-compatible.");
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
      if ((0, import_protocol2.isSaveEntries)(data)) return Object.assign(empty(), data);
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
    if (!(0, import_protocol2.isSchemaVersion)(candidate)) throw new JumbyError("INVALID_SAVE_VERSION", "Save schemaVersion must be a positive integer.");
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
function leaderboardEntry({ rank, score, player }) {
  return { rank, score, player: profile(player) };
}
function isUnavailable(error) {
  return error instanceof JumbyError && (error.code === "TIMEOUT" || error.code === "SEND_FAILED" || error.code === "UNAVAILABLE" || error.code === "UNSUPPORTED_CAPABILITY" || error.code === "NOT_IMPLEMENTED");
}
function createModules(sdk) {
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
  const player = {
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
  return { configureSave: saves.configure, save: saves.api, economy: createEconomy(saves, track), analytics, ads, player, share, leaderboards };
}

// src/index.ts
var SDK_VERSION = version;
var DEFAULT_SHELL_ORIGIN = "https://jumby.gg";
var DEFAULT_TIMEOUT_MS = 5e3;
var envelope = { channel: import_protocol3.BRIDGE_CHANNEL, protocolVersion: import_protocol3.PROTOCOL_VERSION };
function validateOrigin(origin) {
  try {
    const url = new URL(origin);
    if ((url.protocol === "https:" || url.protocol === "http:") && url.origin === origin) return origin;
  } catch {
  }
  throw new JumbyError("INVALID_ORIGIN", "shellOrigin must be an exact HTTP(S) origin.");
}
function publicSession({ gameId, sessionId, locale, player, profile: profile2 }) {
  return Object.freeze({
    gameId,
    sessionId,
    ...locale === void 0 ? {} : { locale },
    ...profile2 === void 0 ? {} : { profile: Object.freeze({
      playerId: profile2.playerId,
      displayName: profile2.displayName,
      avatarUrl: profile2.avatarUrl
    }) },
    ...player === void 0 ? {} : {
      player: Object.freeze({
        id: player.id,
        ...player.displayName === void 0 ? {} : { displayName: player.displayName }
      })
    }
  });
}
function fromBridgeError({ code, message }) {
  return new JumbyError(code, message);
}
var _events, _pending, _handshake, _session, _capabilities, _connection, _disposed, _unlockScroll, _muted, _shellPaused, _lifecycle, _modules, _receive, _Jumby_instances, post_fn, sendError_fn, requestId_fn, requireSession_fn, disconnect_fn, dispatch_fn;
var Jumby = class {
  constructor() {
    __privateAdd(this, _Jumby_instances);
    __privateAdd(this, _events, new EventTarget());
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
    __privateAdd(this, _modules, createModules(this));
    this.save = __privateGet(this, _modules).save;
    this.economy = __privateGet(this, _modules).economy;
    this.analytics = __privateGet(this, _modules).analytics;
    this.ads = __privateGet(this, _modules).ads;
    this.player = __privateGet(this, _modules).player;
    this.share = __privateGet(this, _modules).share;
    this.leaderboards = __privateGet(this, _modules).leaderboards;
    __privateAdd(this, _receive, (event) => {
      const connection = __privateGet(this, _connection);
      if (!connection || event.origin !== connection.origin || event.source !== connection.parent) return;
      const message = event.data;
      if (!(0, import_protocol3.isShellToGameMessage)(message)) return;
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
    __privateGet(this, _events).addEventListener(type, handle);
    return () => __privateGet(this, _events).removeEventListener(type, handle);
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
    if (!(0, import_protocol3.isGameToShellMessage)(message)) throw new JumbyError("INVALID_MESSAGE", "Invalid Jumby lifecycle event.");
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
    const error = new JumbyError("DISPOSED", "This SDK instance has been disposed.");
    __privateGet(this, _handshake)?.reject(error);
    for (const request of __privateGet(this, _pending).values()) request.reject(error);
    __privateMethod(this, _Jumby_instances, disconnect_fn).call(this);
    __privateSet(this, _session, void 0);
    __privateSet(this, _capabilities, Object.freeze([]));
  }
};
_events = new WeakMap();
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
  if (!(0, import_protocol3.isGameToShellMessage)(message)) throw new JumbyError("INVALID_MESSAGE", "Invalid Jumby bridge message.");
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
  __privateGet(this, _events).dispatchEvent(new CustomEvent(event.type, { detail: event }));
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
