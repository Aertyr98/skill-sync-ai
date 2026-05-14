// === DOMAIN: VECTOR DB INTERFACES ===

export interface IVectorRecord {
    id: string;
    values: number[];
    metadata: Record<string, any>;
}

export interface IVectorDbService {
    upsertVectors(records: IVectorRecord[]): Promise<void>;

    searchSimilar(vector: number[], topK: number): Promise<any[]>;

    deleteAll(): Promise<void>;
}

export interface IEmbeddingService {
    generateEmbedding(text: string): Promise<number[]>;
}