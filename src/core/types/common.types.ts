// === DOMAIN SHARED TYPES ===

// --- Deep Partial Utility ---
export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;

// --- Generic Response Wrapper ---
export interface IResponse<T> {
    data: T | null;
    success: boolean;
    error?: string;
    meta?: Record<string, unknown>;
}