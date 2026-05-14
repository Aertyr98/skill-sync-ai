// === INFRASTRUCTURE: PINECONE IMPLEMENTATION ===
import {Pinecone, RecordMetadata} from '@pinecone-database/pinecone';
import {IVectorDbService, IVectorRecord} from '@/core/interfaces/vector-db.interface';

export class PineconeService implements IVectorDbService {
    private readonly client: Pinecone;
    private readonly indexName: string;
    private indexHost?: string;

    constructor() {
        // Initialize DB client with environment configuration
        this.client = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY as string,
        });
        this.indexName = process.env.PINECONE_INDEX_NAME || 'skillsync';
    }

    // --- Retrieve Target Index Configuration ---
    private async getIndex() {
        // Fetch and cache index host URL to comply with SDK v7 requirements
        if (!this.indexHost) {
            const indexModel = await this.client.describeIndex(this.indexName);
            if (!indexModel.host) throw new Error("Index host not found");
            this.indexHost = indexModel.host;
        }

        // Return initialized index reference
        return this.client.index({host: this.indexHost});
    }

    // --- Upsert Domain Records into Vector Storage ---
    async upsertVectors(records: IVectorRecord[]): Promise<void> {
        const index = await this.getIndex();

        // Map domain entities to strict external SDK format
        const pineconeRecords = records.map(record => ({
            id: record.id,
            values: record.values,
            metadata: record.metadata as RecordMetadata
        }));

        // Execute batch upsert directly with array
        await index.upsert({records: pineconeRecords} as any);
    }

    // --- Search Similar Vectors ---
    async searchSimilar(vector: number[], topK: number = 1): Promise<any[]> {
        const index = await this.getIndex();

        // Perform vector search requesting metadata payload
        const queryResponse = await index.query({
            vector,
            topK,
            includeMetadata: true,
        });

        // Extract and return pure domain metadata objects
        return queryResponse.matches
            .filter(match => match.metadata)
            .map(match => match.metadata);
    }

    // --- Delete All Records from Index ---
    async deleteAll(): Promise<void> {
        const index = await this.getIndex();

        // Purge all records within the current default namespace
        await index.deleteAll();
    }
}