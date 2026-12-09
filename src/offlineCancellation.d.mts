export declare function throwIfAborted(signal?: AbortSignal): void;
export declare function runCleanupSteps(steps: Array<() => void | Promise<void>>): Promise<unknown[]>;
