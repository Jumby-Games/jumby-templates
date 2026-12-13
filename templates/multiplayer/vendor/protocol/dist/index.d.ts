declare const BRIDGE_CHANNEL: "jumby";
declare const PROTOCOL_VERSION: 1;
declare const SDK_MAJOR_VERSION: 1;
declare function isProtocolCompatible(version: unknown): version is typeof PROTOCOL_VERSION;
declare function isSdkCompatible(version: unknown): version is string;
type JsonValue = null | boolean | number | string | JsonValue[] | {
    [key: string]: JsonValue;
};
interface BridgeError {
    readonly code: string;
    readonly message: string;
}
interface SessionContext {
    readonly gameId: string;
    readonly sessionId: string;
    readonly player?: {
        readonly id: string;
        readonly displayName?: string;
    };
    readonly profile?: PlayerProfile;
    readonly locale?: string;
}
interface PlayerProfile {
    readonly playerId: string;
    readonly displayName: string;
    readonly avatarUrl: string | null;
}
interface SaveEntry {
    readonly value: JsonValue;
    readonly schemaVersion: number;
}
interface LeaderboardEntry {
    readonly rank: number;
    readonly score: number;
    readonly player: PlayerProfile;
}
interface LeaderboardQuery {
    leaderboardId: string;
    periodKey?: string;
}
type MultiplayerState = Record<string, JsonValue>;
interface MultiplayerMatchOptions {
    maxPlayers?: number;
    metadata?: MultiplayerState;
}
interface MultiplayerCreateRoomOptions extends MultiplayerMatchOptions {
    isPublic?: boolean;
}
interface MultiplayerRoomTicket {
    roomId: string;
    code: string;
    wsUrl: string;
    token: string;
    shareUrl: string;
    playerId: string;
}
interface MultiplayerRoomListing {
    id: string;
    code: string;
    playerCount: number;
    maxPlayers: number;
    metadata: MultiplayerState;
}
interface MultiplayerPlayer {
    readonly id: string;
    readonly displayName: string;
    readonly avatarUrl: string | null;
    readonly isHost: boolean;
    readonly state: Readonly<MultiplayerState>;
}
type MultiplayerClientFrame = {
    type: "send";
    event: string;
    payload: JsonValue;
    targetId?: string;
} | {
    type: "set_state";
    patch: MultiplayerState;
} | {
    type: "set_player_state";
    patch: MultiplayerState;
} | {
    type: "lock";
} | {
    type: "ping";
};
type MultiplayerServerFrame = {
    type: "welcome";
    roomId: string;
    code: string;
    selfId: string;
    hostId: string;
    players: MultiplayerPlayer[];
    state: MultiplayerState;
} | {
    type: "message";
    event: string;
    payload: JsonValue;
    fromId: string;
} | {
    type: "state_changed";
    state: MultiplayerState;
    patch: MultiplayerState;
} | {
    type: "players_changed";
    players: MultiplayerPlayer[];
} | {
    type: "host_changed";
    hostId: string;
} | ({
    type: "error";
} & BridgeError) | {
    type: "pong";
};
type GameSignal = "game.loadingStart" | "game.loadingFinished" | "game.ready" | "game.start" | "game.pause" | "game.resume" | "game.over" | "game.restart";
type GameLifecycleEvent = {
    [Type in GameSignal]: {
        type: Type;
    };
}[GameSignal] | {
    type: "game.loadingProgress";
    progress: number;
} | {
    type: "game.error";
    error: BridgeError;
};
type ShellLifecycleEvent = Extract<GameLifecycleEvent, {
    type: "game.pause" | "game.resume" | "game.error";
}>;
type ShellControlEvent = ShellLifecycleEvent | {
    type: "game.audioMute";
    muted: boolean;
};
interface BridgeOperations {
    "analytics.track": {
        params: {
            name: string;
            properties?: Record<string, JsonValue>;
        };
        result: null;
    };
    "ads.showRewarded": {
        params: null | {
            placement?: string;
        };
        result: {
            completed: boolean;
        };
    };
    "ads.showCommercial": {
        params: null;
        result: {
            completed: boolean;
        };
    };
    "save.get": {
        params: {
            key: string;
        };
        result: {
            found: false;
        } | {
            found: true;
            value: JsonValue;
            schemaVersion?: number;
        };
    };
    "save.set": {
        params: {
            key: string;
            value: JsonValue;
            schemaVersion?: number;
        };
        result: null;
    };
    "save.delete": {
        params: {
            key: string;
        };
        result: null;
    };
    "save.getAll": {
        params: null;
        result: Record<string, SaveEntry>;
    };
    "player.login": {
        params: null;
        result: {
            signedIn: boolean;
        };
    };
    "player.getProfile": {
        params: null;
        result: PlayerProfile | null;
    };
    "share.createUrl": {
        params: {
            params: Record<string, string>;
        };
        result: {
            url: string;
        };
    };
    "share.getParam": {
        params: {
            name: string;
        };
        result: {
            value: string | null;
        };
    };
    "leaderboards.submitScore": {
        params: LeaderboardQuery & {
            score: number;
        };
        result: null;
    };
    "leaderboards.getTopScores": {
        params: LeaderboardQuery & {
            limit?: number;
        };
        result: LeaderboardEntry[];
    };
    "leaderboards.getPlayerRank": {
        params: LeaderboardQuery;
        result: LeaderboardEntry | null;
    };
    "multiplayer.createRoom": {
        params: MultiplayerCreateRoomOptions;
        result: MultiplayerRoomTicket;
    };
    "multiplayer.joinRoom": {
        params: {
            codeOrRoomId: string;
        };
        result: MultiplayerRoomTicket;
    };
    "multiplayer.quickMatch": {
        params: MultiplayerMatchOptions;
        result: MultiplayerRoomTicket;
    };
    "multiplayer.listRooms": {
        params: null;
        result: {
            rooms: MultiplayerRoomListing[];
        };
    };
}
type BridgeMethod = keyof BridgeOperations;
type BridgeCapability = BridgeMethod;
interface BridgeEnvelope {
    channel: typeof BRIDGE_CHANNEL;
    protocolVersion: typeof PROTOCOL_VERSION;
}
type InitializeMessage = BridgeEnvelope & {
    type: "sdk.initialize";
    requestId: string;
    gameId: string;
    sdkVersion: string;
};
type InitializeResult = BridgeEnvelope & {
    type: "shell.initialize.result";
    requestId: string;
} & ({
    ok: true;
    session: SessionContext;
    capabilities: readonly string[];
} | {
    ok: false;
    error: BridgeError;
});
type BridgeRequest = {
    [M in BridgeMethod]: BridgeEnvelope & {
        type: "sdk.request";
        requestId: string;
        sessionId: string;
        method: M;
        params: BridgeOperations[M]["params"];
    };
}[BridgeMethod];
type BridgeResponse = {
    [M in BridgeMethod]: BridgeEnvelope & {
        type: "shell.response";
        requestId: string;
        sessionId: string;
        method: M;
    } & ({
        ok: true;
        result: BridgeOperations[M]["result"];
    } | {
        ok: false;
        error: BridgeError;
    });
}[BridgeMethod];
type GameToShellMessage = InitializeMessage | (BridgeEnvelope & {
    type: "sdk.lifecycle";
    sessionId: string;
    event: GameLifecycleEvent;
}) | BridgeRequest;
type ShellToGameMessage = InitializeResult | (BridgeEnvelope & {
    type: "shell.lifecycle";
    sessionId: string;
    event: ShellControlEvent;
}) | (BridgeEnvelope & {
    type: "shell.request.progress";
    requestId: string;
    sessionId: string;
    method: "ads.showCommercial" | "ads.showRewarded";
    stage: "started";
}) | BridgeResponse;
declare function isBridgeError(value: unknown): value is BridgeError;
declare function isHttpUrl(value: unknown): value is string;
declare function isGameLifecycleEvent(value: unknown): value is GameLifecycleEvent;
declare function isJsonValue(value: unknown): value is JsonValue;
declare function isSchemaVersion(value: unknown): value is number;
declare function isSaveEntries(value: unknown): value is Record<string, SaveEntry>;
declare function isMultiplayerMatchOptions(value: unknown): value is MultiplayerMatchOptions;
declare function isMultiplayerCreateRoomOptions(value: unknown): value is MultiplayerCreateRoomOptions;
declare function isMultiplayerClientFrame(value: unknown): value is MultiplayerClientFrame;
declare function isMultiplayerServerFrame(value: unknown): value is MultiplayerServerFrame;
declare function isGameToShellMessage(value: unknown): value is GameToShellMessage;
declare function isShellToGameMessage(value: unknown): value is ShellToGameMessage;

export { BRIDGE_CHANNEL, type BridgeCapability, type BridgeEnvelope, type BridgeError, type BridgeMethod, type BridgeOperations, type BridgeRequest, type BridgeResponse, type GameLifecycleEvent, type GameToShellMessage, type InitializeMessage, type InitializeResult, type JsonValue, type LeaderboardEntry, type LeaderboardQuery, type MultiplayerClientFrame, type MultiplayerCreateRoomOptions, type MultiplayerMatchOptions, type MultiplayerPlayer, type MultiplayerRoomListing, type MultiplayerRoomTicket, type MultiplayerServerFrame, type MultiplayerState, PROTOCOL_VERSION, type PlayerProfile, SDK_MAJOR_VERSION, type SaveEntry, type SessionContext, type ShellControlEvent, type ShellLifecycleEvent, type ShellToGameMessage, isBridgeError, isGameLifecycleEvent, isGameToShellMessage, isHttpUrl, isJsonValue, isMultiplayerClientFrame, isMultiplayerCreateRoomOptions, isMultiplayerMatchOptions, isMultiplayerServerFrame, isProtocolCompatible, isSaveEntries, isSchemaVersion, isSdkCompatible, isShellToGameMessage };
