import * as _jumby_protocol from '@jumby/protocol';
import { JsonValue, SessionContext, GameLifecycleEvent, ShellControlEvent, BridgeError, BridgeMethod, BridgeOperations } from '@jumby/protocol';
export { GameLifecycleEvent, SessionContext } from '@jumby/protocol';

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

declare class JumbyError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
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

export { DEFAULT_SHELL_ORIGIN, type EconomyState, type InitializeOptions, Jumby, JumbyError, type JumbyEvent, type JumbyModule, type PurchaseItemOptions, SDK_VERSION, type SaveOptions, jumby as default, jumby };
