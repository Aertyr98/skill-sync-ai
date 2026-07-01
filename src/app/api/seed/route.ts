// === APPLICATION API LAYER ===
import {NextResponse} from 'next/server';
import {MOCK_CANDIDATES} from '@/core/mocks/database.mock';
import {IVectorRecord, IVectorDbService, IEmbeddingService} from '@/core/interfaces/vector-db.interface';
import {IResponse} from '@/core/types/common.types';

// 1. Trigger DI Bootstrapping
import '@/infrastructure/di/bootstrap';
import {container} from '@/infrastructure/di/container';

// --- Seed Vector Database (GET) ---
export async function GET() {
    try {
        // 1. Resolve domain services via DI Container
        const aiService = container.resolve<IEmbeddingService>('AIService');
        const dbService = container.resolve<IVectorDbService>('VectorDbService');

        // 2. Execute full wipe before sync
        // Note: For production use differential sync to avoid downtime
        await dbService.deleteAll();

        const records: IVectorRecord[] = [];

        // 3. Process sequentially to prevent API Rate Limiting
        for (const candidate of MOCK_CANDIDATES) {

            // 1. Prepare text payload for embedding generation
            const textToEmbed = `${candidate.role}. Skills: ${candidate.skills.technical.join(', ')}. ${candidate.summary}`;
            const vector = await aiService.generateEmbedding(textToEmbed);

            // 2. Flatten metadata payload for Pinecone compatibility
            const flatMetadata = {
                id: candidate.id,
                fullName: candidate.fullName,
                role: candidate.role,
                experienceYears: candidate.experienceYears,
                summary: candidate.summary,
                // Pinecone natively supports arrays of strings
                technicalSkills: candidate.skills.technical,
                languages: candidate.skills.languages,
                // Provide an empty array fallback to prevent SDK type errors
                projects: candidate.projects || []
            };

            // 3. Construct infrastructure vector record
            records.push({
                id: candidate.id,
                values: vector,
                metadata: flatMetadata
            });
        }

        // 4. Execute batch upsert
        await dbService.upsertVectors(records);

        // --- Construct Standardized Response ---
        const successResponse: IResponse<{ message: string, count: number }> = {
            success: true,
            data: {message: 'Database seeded successfully', count: records.length}
        };

        return NextResponse.json(successResponse, {status: 200});
    } catch (error: any) {
        const errorResponse: IResponse<null> = {
            success: false,
            data: null,
            error: error.message || 'Failed to seed database'
        };
        return NextResponse.json(errorResponse, {status: 500});
    }
}