// === DOMAIN: VECTOR DB INTERFACES ===

// --- Vector Record ---
export interface IVectorRecord {
    id: string;
    values: number[];
    metadata: Record<string, any>;
}

// --- Vector Database Service ---
export interface IVectorDbService {
    upsertVectors(records: IVectorRecord[]): Promise<void>;

    // 1. Includes minScore parameter for semantic relevance threshold
    searchSimilar(vector: number[], topK: number, minScore?: number): Promise<any[]>;

    deleteAll(): Promise<void>;
}

// --- Embedding Service ---
export interface IEmbeddingService {
    generateEmbedding(text: string): Promise<number[]>;
}