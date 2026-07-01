// === DOMAIN PAGINATION INTERFACES ===

// --- Standard Pagination Request ---
export interface IPaginationParams {
    page: number;
    limit: number;
    query?: string;
}

// --- Standard Pagination Response ---
export interface IPaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    // 1. Metadata to inform LLM if it should ask the user about pagination
    hasNextPage: boolean;
}