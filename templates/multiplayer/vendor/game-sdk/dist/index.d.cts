import * as _jumby_protocol from '@jumby/protocol';
import { MultiplayerPlayer, MultiplayerState, JsonValue, MultiplayerCreateRoomOptions, MultiplayerMatchOptions, MultiplayerRoomListing, SessionContext, GameLifecycleEvent, ShellControlEvent, BridgeError, BridgeMethod, BridgeOperations } from '@jumby/protocol';
export { GameLifecycleEvent, MultiplayerCreateRoomOptions, MultiplayerPlayer, MultiplayerRoomListing, MultiplayerState, SessionContext } from '@jumby/protocol';

declare class JumbyError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}

type RoomEvents = {
    message: [event: string, payload: JsonValue, fromPlayerId: string];
    state: [state: Readonly<MultiplayerState>, patch: Readonly<MultiplayerState>];
    players: [players: readonly MultiplayerPlayer[]];
    host: [newHostId: string, amIHost: boolean];
    disconnect: [reason: string];
};
type Listener<T extends keyof RoomEvents> = (...args: RoomEvents[T]) => void;
interface MultiplayerRoom {
    readonly id: string;
    readonly code: string;
    readonly shareUrl: string;
    readonly selfId: string;
    readonly isHost: boolean;
    readonly players: readonly MultiplayerPlayer[];
    readonly state: Readonly<MultiplayerState>;
    send(event: string, payload: JsonValue): void;
    sendTo(playerId: string, event: string, payload: JsonValue): void;
    setState(patch: MultiplayerState): void;
    setPlayerState(patch: MultiplayerState): void;
    lock(): void;
    leave(): void;
    onMessage(listener: Listener<"message">): () => void;
    onStateChange(listener: Listener<"state">): () => void;
    onPlayersChange(listener: Listener<"players">): () => void;
    onHostChange(listener: Listener<"host">): () => void;
    onDisconnect(listener: Listener<"disconnect">): () => void;
}

interface MultiplayerQuickMatchOptions extends MultiplayerMatchOptions {
    mode?: string;
}
interface Multiplayer {
    createRoom(options?: MultiplayerCreateRoomOptions): Promise<MultiplayerRoom | null>;
    joinRoom(codeOrRoomId: string): Promise<MultiplayerRoom | null>;
    quickMatch(options?: MultiplayerQuickMatchOptions): Promise<MultiplayerRoom | null>;
    listRooms(): Promise<MultiplayerRoomListing[]>;
}

interface SaveOptions {
    schemaVersion?: number;
    migrate?(value: JsonValue, fromVersion: number, toVersion: number): JsonValue | Promise<JsonValue>;
}

interface EconomyState {
    currencies: Record<string, number>;
    items: Record<string, number>;
    upgrades: Record<string, number>;
    [key: string]: JsonValue;
}
interface PurchaseItemOptions {
    itemId: string;
    currency: string;
    price: number;
    quantity?: number;
}

interface CommercialOptions {
    onStart?: () => void;
}
interface RewardedOptions extends CommercialOptions {
    placement?: string;
}

declare const SDK_VERSION: string;
declare const DEFAULT_SHELL_ORIGIN = "https://jumby.gg";
interface InitializeOptions {
    gameId: string;
    shellOrigin?: string;
    timeoutMs?: number;
    save?: SaveOptions;
}
interface JumbyModule<T> {
    create(sdk: Jumby): T;
}
type JumbyEvent = GameLifecycleEvent | ShellControlEvent;
declare class Jumby {
    #private;
    readonly save: {
        get(key: string): Promise<_jumby_protocol.JsonValue | undefined>;
        set(key: string, value: _jumby_protocol.JsonValue): Promise<void>;
        delete(key: string): Promise<void>;
        getAll(): Promise<Record<string, _jumby_protocol.JsonValue>>;
    };
    readonly economy: {
        getState(): Promise<EconomyState>;
        setState(value: EconomyState): Promise<void>;
        changeCurrency(currency: string, delta: number): Promise<number>;
        purchaseItem({ itemId, currency, price, quantity }: PurchaseItemOptions): Promise<boolean>;
    };
    readonly analytics: {
        track: (name: string, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
        levelStart: (level: string | number, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
        levelComplete: (level: string | number, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
        levelFail: (level: string | number, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
        currencyChange: (currency: string, delta: number, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
        itemUsed: (itemId: string, properties?: Record<string, _jumby_protocol.JsonValue>) => Promise<void>;
    };
    readonly ads: {
        isAvailable(kind?: "commercial" | "rewarded"): boolean;
        showCommercial({ onStart }?: CommercialOptions): Promise<{
            completed: boolean;
        }>;
        showRewarded({ placement, onStart }?: RewardedOptions): Promise<{
            completed: boolean;
        }>;
    };
    readonly player: {
        login(): Promise<boolean>;
        getProfile(): Promise<_jumby_protocol.PlayerProfile | null>;
    };
    readonly share: {
        createUrl(params?: Record<string, string>): Promise<string | null>;
        getParam(name: string): Promise<string | null>;
    };
    readonly leaderboards: {
        submitScore(leaderboardId: string, score: number, periodKey?: string): Promise<boolean>;
        getTopScores(leaderboardId: string, options?: Omit<_jumby_protocol.LeaderboardQuery, "leaderboardId"> & {
            limit?: number;
        }): Promise<_jumby_protocol.LeaderboardEntry[]>;
        getPlayerRank(leaderboardId: string, periodKey?: string): Promise<_jumby_protocol.LeaderboardEntry | null>;
    };
    readonly multiplayer: Multiplayer;
    get mode(): "shell" | "standalone" | undefined;
    get gameId(): string | undefined;
    get session(): SessionContext | undefined;
    get capabilities(): readonly string[];
    hasCapability(capability: string): boolean;
    initialize(options: InitializeOptions): Promise<SessionContext>;
    on<Type extends JumbyEvent["type"]>(type: Type, listener: (event: Extract<JumbyEvent, {
        type: Type;
    }>) => void): () => void;
    loadingStart(): void;
    loadingProgress(progress: number): void;
    loadingFinished(): void;
    ready(): void;
    start(): void;
    pause(): void;
    resume(): void;
    over(): void;
    restart(): void;
    error(error: BridgeError): void;
    report(event: GameLifecycleEvent): void;
    use<T>(module: JumbyModule<T>): T;
    request<M extends BridgeMethod>(method: M, params: BridgeOperations[NoInfer<M>]["params"], options?: {
        onStart?: () => void;
        timeoutMs?: number;
    }): Promise<BridgeOperations[M]["result"]>;
    dispose(): void;
}
declare const jumby: Jumby;

export { DEFAULT_SHELL_ORIGIN, type EconomyState, type InitializeOptions, Jumby, JumbyError, type JumbyEvent, type JumbyModule, type Multiplayer, type MultiplayerQuickMatchOptions, type MultiplayerRoom, type PurchaseItemOptions, SDK_VERSION, type SaveOptions, jumby as default, jumby };
