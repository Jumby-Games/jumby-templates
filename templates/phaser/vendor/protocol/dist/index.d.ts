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
declare function isGameToShellMessage(value: unknown): value is GameToShellMessage;
declare function isShellToGameMessage(value: unknown): value is ShellToGameMessage;

export { BRIDGE_CHANNEL, type BridgeCapability, type BridgeEnvelope, type BridgeError, type BridgeMethod, type BridgeOperations, type BridgeRequest, type BridgeResponse, type GameLifecycleEvent, type GameToShellMessage, type InitializeMessage, type InitializeResult, type JsonValue, type LeaderboardEntry, type LeaderboardQuery, PROTOCOL_VERSION, type PlayerProfile, SDK_MAJOR_VERSION, type SaveEntry, type SessionContext, type ShellControlEvent, type ShellLifecycleEvent, type ShellToGameMessage, isBridgeError, isGameLifecycleEvent, isGameToShellMessage, isHttpUrl, isJsonValue, isProtocolCompatible, isSaveEntries, isSchemaVersion, isSdkCompatible, isShellToGameMessage };
