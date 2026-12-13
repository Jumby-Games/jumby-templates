"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BRIDGE_CHANNEL: () => BRIDGE_CHANNEL,
  PROTOCOL_VERSION: () => PROTOCOL_VERSION,
  SDK_MAJOR_VERSION: () => SDK_MAJOR_VERSION,
  isBridgeError: () => isBridgeError,
  isGameLifecycleEvent: () => isGameLifecycleEvent,
  isGameToShellMessage: () => isGameToShellMessage,
  isHttpUrl: () => isHttpUrl,
  isJsonValue: () => isJsonValue,
  isMultiplayerClientFrame: () => isMultiplayerClientFrame,
  isMultiplayerCreateRoomOptions: () => isMultiplayerCreateRoomOptions,
  isMultiplayerMatchOptions: () => isMultiplayerMatchOptions,
  isMultiplayerServerFrame: () => isMultiplayerServerFrame,
  isProtocolCompatible: () => isProtocolCompatible,
  isSaveEntries: () => isSaveEntries,
  isSchemaVersion: () => isSchemaVersion,
  isSdkCompatible: () => isSdkCompatible,
  isShellToGameMessage: () => isShellToGameMessage
});
module.exports = __toCommonJS(index_exports);
var BRIDGE_CHANNEL = "jumby";
var PROTOCOL_VERSION = 1;
var SDK_MAJOR_VERSION = 1;
function isProtocolCompatible(version) {
  return version === PROTOCOL_VERSION;
}
function isSdkCompatible(version) {
  return isReleaseVersion(version) && version.split(".")[0] === String(SDK_MAJOR_VERSION);
}
function isRecord(value) {
  if (typeof value !== "object" || value === null) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function isNonemptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}
function isReleaseVersion(value) {
  return typeof value === "string" && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value);
}
function isBridgeError(value) {
  return isRecord(value) && isNonemptyString(value.code) && isNonemptyString(value.message);
}
function isSessionContext(value) {
  return isRecord(value) && isNonemptyString(value.gameId) && isNonemptyString(value.sessionId) && (value.locale === void 0 || isNonemptyString(value.locale)) && (value.profile === void 0 || isPlayerProfile(value.profile)) && (value.player === void 0 || isRecord(value.player) && isNonemptyString(value.player.id) && (value.player.displayName === void 0 || isNonemptyString(value.player.displayName)));
}
function isHttpUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}
function isPlayerProfile(value) {
  return isRecord(value) && isNonemptyString(value.playerId) && typeof value.displayName === "string" && (value.avatarUrl === null || isHttpUrl(value.avatarUrl));
}
function isUnitInterval(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}
function isGameLifecycleEvent(value) {
  if (!isRecord(value)) return false;
  switch (value.type) {
    case "game.loadingStart":
    case "game.loadingFinished":
    case "game.ready":
    case "game.start":
    case "game.pause":
    case "game.resume":
    case "game.over":
    case "game.restart":
      return true;
    case "game.loadingProgress":
      return isUnitInterval(value.progress);
    case "game.error":
      return isBridgeError(value.error);
    default:
      return false;
  }
}
function isShellControlEvent(value) {
  return isRecord(value) && (value.type === "game.pause" || value.type === "game.resume" || value.type === "game.error" && isBridgeError(value.error) || value.type === "game.audioMute" && typeof value.muted === "boolean");
}
function isDenseArray(value, isItem) {
  if (!Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return keys.length === value.length && keys.every((key, index) => key === String(index) && isItem(value[index]));
}
function isJsonValue(value) {
  const ancestors = /* @__PURE__ */ new Set();
  const validated = /* @__PURE__ */ new WeakMap();
  function visit(item, depth) {
    if (item === null || typeof item === "boolean" || typeof item === "string") return true;
    if (typeof item === "number") return Number.isFinite(item);
    if (depth >= 64 || !(isRecord(item) || Array.isArray(item)) || ancestors.has(item)) return false;
    if ((validated.get(item) ?? -1) >= depth) return true;
    ancestors.add(item);
    const valid = Array.isArray(item) ? isDenseArray(item, (entry) => visit(entry, depth + 1)) : Object.values(item).every((entry) => visit(entry, depth + 1));
    ancestors.delete(item);
    if (valid) validated.set(item, depth);
    return valid;
  }
  return visit(value, 0);
}
var methods = {
  "analytics.track": true,
  "ads.showRewarded": true,
  "ads.showCommercial": true,
  "save.get": true,
  "save.set": true,
  "save.delete": true,
  "save.getAll": true,
  "player.login": true,
  "player.getProfile": true,
  "share.createUrl": true,
  "share.getParam": true,
  "leaderboards.submitScore": true,
  "leaderboards.getTopScores": true,
  "leaderboards.getPlayerRank": true,
  "multiplayer.createRoom": true,
  "multiplayer.joinRoom": true,
  "multiplayer.quickMatch": true,
  "multiplayer.listRooms": true
};
function isBridgeMethod(value) {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(methods, value);
}
function isSchemaVersion(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}
function isSaveEntries(value) {
  return isRecord(value) && Object.entries(value).every(([key, entry]) => isNonemptyString(key) && isRecord(entry) && isSchemaVersion(entry.schemaVersion) && isJsonValue(entry.value));
}
function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function isLeaderboardEntry(value) {
  return isRecord(value) && isSchemaVersion(value.rank) && isFiniteNumber(value.score) && isPlayerProfile(value.player);
}
function isLeaderboardQuery(value) {
  return isRecord(value) && isNonemptyString(value.leaderboardId) && (value.periodKey === void 0 || isNonemptyString(value.periodKey));
}
function isMultiplayerState(value) {
  return isRecord(value) && isJsonValue(value);
}
function isMaxPlayers(value) {
  return isSchemaVersion(value) && value <= 16;
}
function isMultiplayerMatchOptions(value) {
  return isRecord(value) && (value.maxPlayers === void 0 || isMaxPlayers(value.maxPlayers)) && (value.metadata === void 0 || isMultiplayerState(value.metadata));
}
function isMultiplayerCreateRoomOptions(value) {
  return isRecord(value) && isMultiplayerMatchOptions(value) && (value.isPublic === void 0 || typeof value.isPublic === "boolean");
}
function isWebSocketUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (url.protocol === "wss:" || url.protocol === "ws:") && !url.username && !url.password && !url.hash;
  } catch {
    return false;
  }
}
function isMultiplayerRoomTicket(value) {
  return isRecord(value) && isNonemptyString(value.roomId) && isNonemptyString(value.code) && isWebSocketUrl(value.wsUrl) && isNonemptyString(value.token) && isHttpUrl(value.shareUrl) && isNonemptyString(value.playerId);
}
function isMultiplayerRoomListing(value) {
  return isRecord(value) && isNonemptyString(value.id) && isNonemptyString(value.code) && isMaxPlayers(value.maxPlayers) && typeof value.playerCount === "number" && Number.isSafeInteger(value.playerCount) && value.playerCount >= 0 && value.playerCount <= value.maxPlayers && isMultiplayerState(value.metadata);
}
function isMultiplayerPlayer(value) {
  return isRecord(value) && isNonemptyString(value.id) && typeof value.displayName === "string" && (value.avatarUrl === null || isHttpUrl(value.avatarUrl)) && typeof value.isHost === "boolean" && isMultiplayerState(value.state);
}
function isMultiplayerClientFrame(value) {
  if (!isRecord(value)) return false;
  switch (value.type) {
    case "send":
      return isNonemptyString(value.event) && isJsonValue(value.payload) && (value.targetId === void 0 || isNonemptyString(value.targetId));
    case "set_state":
    case "set_player_state":
      return isMultiplayerState(value.patch);
    case "lock":
    case "ping":
      return true;
    default:
      return false;
  }
}
function isMultiplayerServerFrame(value) {
  if (!isRecord(value)) return false;
  switch (value.type) {
    case "welcome":
      return isNonemptyString(value.roomId) && isNonemptyString(value.code) && isNonemptyString(value.selfId) && isNonemptyString(value.hostId) && isDenseArray(value.players, isMultiplayerPlayer) && isMultiplayerState(value.state);
    case "message":
      return isNonemptyString(value.event) && isJsonValue(value.payload) && isNonemptyString(value.fromId);
    case "state_changed":
      return isMultiplayerState(value.state) && isMultiplayerState(value.patch);
    case "players_changed":
      return isDenseArray(value.players, isMultiplayerPlayer);
    case "host_changed":
      return isNonemptyString(value.hostId);
    case "error":
      return isBridgeError(value);
    case "pong":
      return true;
    default:
      return false;
  }
}
function isRequestParams(method, value) {
  switch (method) {
    case "analytics.track":
      return isRecord(value) && isNonemptyString(value.name) && (value.properties === void 0 || isRecord(value.properties) && isJsonValue(value.properties));
    case "ads.showRewarded":
      return value === null || isRecord(value) && (value.placement === void 0 || isNonemptyString(value.placement));
    case "ads.showCommercial":
    case "save.getAll":
    case "player.login":
    case "player.getProfile":
    case "multiplayer.listRooms":
      return value === null;
    case "save.get":
    case "save.delete":
      return isRecord(value) && isNonemptyString(value.key);
    case "save.set":
      return isRecord(value) && isNonemptyString(value.key) && isJsonValue(value.value) && (value.schemaVersion === void 0 || isSchemaVersion(value.schemaVersion));
    case "share.createUrl":
      return isRecord(value) && isRecord(value.params) && Object.values(value.params).every((entry) => typeof entry === "string");
    case "share.getParam":
      return isRecord(value) && isNonemptyString(value.name);
    case "leaderboards.submitScore":
      return isLeaderboardQuery(value) && isFiniteNumber(value.score);
    case "leaderboards.getTopScores":
      return isLeaderboardQuery(value) && (value.limit === void 0 || isSchemaVersion(value.limit));
    case "leaderboards.getPlayerRank":
      return isLeaderboardQuery(value);
    case "multiplayer.createRoom":
      return isMultiplayerCreateRoomOptions(value);
    case "multiplayer.joinRoom":
      return isRecord(value) && isNonemptyString(value.codeOrRoomId);
    case "multiplayer.quickMatch":
      return isMultiplayerMatchOptions(value);
  }
}
function isResponseResult(method, value) {
  switch (method) {
    case "analytics.track":
    case "save.set":
    case "save.delete":
    case "leaderboards.submitScore":
      return value === null;
    case "ads.showRewarded":
    case "ads.showCommercial":
      return isRecord(value) && typeof value.completed === "boolean";
    case "save.get":
      return isRecord(value) && (value.found === false || value.found === true && isJsonValue(value.value) && (value.schemaVersion === void 0 || isSchemaVersion(value.schemaVersion)));
    case "save.getAll":
      return isSaveEntries(value);
    case "player.login":
      return isRecord(value) && typeof value.signedIn === "boolean";
    case "player.getProfile":
      return value === null || isPlayerProfile(value);
    case "share.createUrl":
      return isRecord(value) && isHttpUrl(value.url);
    case "share.getParam":
      return isRecord(value) && (value.value === null || typeof value.value === "string");
    case "leaderboards.getTopScores":
      return isDenseArray(value, isLeaderboardEntry);
    case "leaderboards.getPlayerRank":
      return value === null || isLeaderboardEntry(value);
    case "multiplayer.createRoom":
    case "multiplayer.joinRoom":
    case "multiplayer.quickMatch":
      return isMultiplayerRoomTicket(value);
    case "multiplayer.listRooms":
      return isRecord(value) && isDenseArray(value.rooms, isMultiplayerRoomListing);
  }
}
function isEnvelope(value) {
  return isRecord(value) && value.channel === BRIDGE_CHANNEL && isProtocolCompatible(value.protocolVersion);
}
function isGameToShellMessage(value) {
  if (!isEnvelope(value)) return false;
  switch (value.type) {
    case "sdk.initialize":
      return isNonemptyString(value.requestId) && isNonemptyString(value.gameId) && isReleaseVersion(value.sdkVersion);
    case "sdk.lifecycle":
      return isNonemptyString(value.sessionId) && isGameLifecycleEvent(value.event);
    case "sdk.request":
      return isNonemptyString(value.requestId) && isNonemptyString(value.sessionId) && isBridgeMethod(value.method) && isRequestParams(value.method, value.params);
    default:
      return false;
  }
}
function isShellToGameMessage(value) {
  if (!isEnvelope(value)) return false;
  switch (value.type) {
    case "shell.initialize.result":
      return isNonemptyString(value.requestId) && (value.ok === true && isSessionContext(value.session) && isDenseArray(value.capabilities, isNonemptyString) || value.ok === false && isBridgeError(value.error));
    case "shell.lifecycle":
      return isNonemptyString(value.sessionId) && isShellControlEvent(value.event);
    case "shell.request.progress":
      return isNonemptyString(value.sessionId) && isNonemptyString(value.requestId) && value.stage === "started" && (value.method === "ads.showCommercial" || value.method === "ads.showRewarded");
    case "shell.response":
      return isNonemptyString(value.requestId) && isNonemptyString(value.sessionId) && isBridgeMethod(value.method) && (value.ok === true && isResponseResult(value.method, value.result) || value.ok === false && isBridgeError(value.error));
    default:
      return false;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BRIDGE_CHANNEL,
  PROTOCOL_VERSION,
  SDK_MAJOR_VERSION,
  isBridgeError,
  isGameLifecycleEvent,
  isGameToShellMessage,
  isHttpUrl,
  isJsonValue,
  isMultiplayerClientFrame,
  isMultiplayerCreateRoomOptions,
  isMultiplayerMatchOptions,
  isMultiplayerServerFrame,
  isProtocolCompatible,
  isSaveEntries,
  isSchemaVersion,
  isSdkCompatible,
  isShellToGameMessage
});
