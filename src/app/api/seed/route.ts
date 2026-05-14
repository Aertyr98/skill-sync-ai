import {NextResponse} from 'next/server';
import {MOCK_CANDIDATES} from '@/core/mocks/database.mock';
import {GeminiService} from '@/infrastructure/ai/gemini.service';
import {PineconeService} from '@/infrastructure/vector-db/pinecone.service';
import {IVectorRecord} from '@/core/interfaces/vector-db.interface';

// --- Seed Vector Database (GET) ---
export async function GET() {
    try {
        const aiService = new GeminiService();
        const dbService = new PineconeService();

        // Full Wipe before sync (MVP approach)
        // Note: For real production, consider Differential Sync to avoid downtime
        await dbService.deleteAll();

        const records: IVectorRecord[] = [];

        // Process sequentially to prevent Race Conditions and API Rate Limiting
        for (const candidate of MOCK_CANDIDATES) {

            // Prepare text payload for embedding generation
            const textToEmbed = `${candidate.role}. Skills: ${candidate.skills.technical.join(', ')}. ${candidate.summary}`;
            const vector = await aiService.generateEmbedding(textToEmbed);

            // Flatten metadata payload for Pinecone compatibility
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

            // Construct domain record
            records.push({
                id: candidate.id,
                values: vector,
                metadata: flatMetadata
            });
        }

        // Execute batch upsert to Vector DB
        await dbService.upsertVectors(records);

        return NextResponse.json({message: 'Database seeded successfully', count: records.length});
    } catch (error: any) {
        return NextResponse.json({error: error.message}, {status: 500});
    }
}