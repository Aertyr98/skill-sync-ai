// === INFRASTRUCTURE: PINECONE IMPLEMENTATION ===
import {Pinecone, RecordMetadata} from '@pinecone-database/pinecone';
import {IVectorDbService, IVectorRecord} from '@/core/interfaces/vector-db.interface';

export class PineconeService implements IVectorDbService {
    private readonly client: Pinecone;
    private readonly indexName: string;
    private indexHost?: string;

    constructor() {
        // 1. Initialize DB client with environment configuration
        this.client = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY as string,
        });
        this.indexName = process.env.PINECONE_INDEX_NAME || 'skillsync';
    }

    // --- Retrieve Target Index Configuration ---
    private async getIndex() {
        // 1. Fetch and cache index host URL to comply with SDK v7 requirements
        if (!this.indexHost) {
            const indexModel = await this.client.describeIndex(this.indexName);
            if (!indexModel.host) throw new Error("Index host not found");
            this.indexHost = indexModel.host;
        }

        // 2. Return initialized index reference
        return this.client.index({host: this.indexHost});
    }

    // --- Upsert Domain Records into Vector Storage ---
    async upsertVectors(records: IVectorRecord[]): Promise<void> {
        const index = await this.getIndex();

        // 1. Map domain entities to strict external SDK format
        const pineconeRecords = records.map(record => ({
            id: record.id,
            values: record.values,
            metadata: record.metadata as RecordMetadata
        }));

        // 2. Execute batch upsert directly with array
        await index.upsert({records: pineconeRecords} as any);
    }

    // --- Search Similar Vectors with Guardrail Threshold ---
    async searchSimilar(vector: number[], topK: number = 1, minScore: number = 0.50): Promise<any[]> {
        const index = await this.getIndex();

        const queryResponse = await index.query({
            vector,
            topK,
            includeMetadata: true,
        });

        // 1. Prevent hallucinated matches using minScore threshold
        // 2. Apply safe baseline for Gemini embeddings cosine similarity
        return queryResponse.matches
            .filter(match => match.metadata && (match.score ?? 0) >= minScore)
            .map(match => match.metadata);
    }

    // --- Delete All Records from Index ---
    async deleteAll(): Promise<void> {
        const index = await this.getIndex();

        // 1. Purge all records within the current default namespace
        await index.deleteAll();
    }
}