// === APPLICATION API LAYER ===
import {NextRequest, NextResponse} from 'next/server';
import {MOCK_CANDIDATES, MOCK_JOBS} from '@/core/mocks/database.mock';
import {IResponse} from '@/core/types/common.types';
import {IMatchResult} from '@/core/interfaces/ai-service.interface';

// 1. Import DI and Interfaces
import '@/infrastructure/di/bootstrap';
import {container} from '@/infrastructure/di/container';
import {IAIService} from '@/core/interfaces/ai-service.interface';
import {IVectorDbService} from '@/core/interfaces/vector-db.interface';
import {logger} from '@/infrastructure/logger/logger.service';

// --- Process Match Request ---
export async function POST(req: NextRequest) {
    try {
        // 1. Extract payload from frontend
        const body = await req.json();
        const {candidateId, jobId, useRAG} = body;

        // 2. Resolve target services in O(1)
        const aiService = container.resolve<IAIService>('AIService');
        const vectorDb = container.resolve<IVectorDbService>('VectorDbService');

        // 3. Validate common required fields
        if (!jobId) {
            const res: IResponse<null> = {success: false, data: null, error: 'jobId is required'};
            return NextResponse.json(res, {status: 400});
        }

        const job = MOCK_JOBS.find(j => j.id === jobId);
        if (!job) {
            const res: IResponse<null> = {success: false, data: null, error: 'Job not found'};
            return NextResponse.json(res, {status: 404});
        }

        let candidate;

        // 4. Execute Selected Matching Strategy
        if (useRAG) {
            // === VECTOR SEARCH STRATEGY ===

            // 1. Convert job requirements into a vector representation
            const jobQueryText = `${job.title}. Requirements: ${job.requirements.join(', ')}`;
            const jobVector = await aiService.generateEmbedding(jobQueryText);

            // 2. Search Pinecone for the most relevant candidate
            const matches = await vectorDb.searchSimilar(jobVector, 1);

            if (matches.length === 0) {
                const res: IResponse<null> = {success: false, data: null, error: 'No candidates found in Vector DB'};
                return NextResponse.json(res, {status: 404});
            }

            // 3. Hydrate flat DB metadata back to Domain candidate structure
            const flatCandidate = matches[0];
            candidate = {
                id: flatCandidate.id,
                fullName: flatCandidate.fullName,
                role: flatCandidate.role,
                experienceYears: flatCandidate.experienceYears,
                summary: flatCandidate.summary,
                skills: {
                    technical: flatCandidate.technicalSkills,
                    languages: flatCandidate.languages
                },
                projects: flatCandidate.projects
            };

        } else {
            // === DIRECT MOCK STRATEGY ===

            // 1. Enforce strict validation for direct matching
            if (!candidateId) {
                const res: IResponse<null> = {success: false, data: null, error: 'candidateId is required without RAG'};
                return NextResponse.json(res, {status: 400});
            }

            // 2. Fetch candidate directly from Mock DB
            candidate = MOCK_CANDIDATES.find(c => c.id === candidateId);
            if (!candidate) {
                const res: IResponse<null> = {success: false, data: null, error: 'Candidate not found'};
                return NextResponse.json(res, {status: 404});
            }
        }

        // --- Execute Generative AI Analysis ---
        const matchResult = await aiService.analyzeFit(
            JSON.stringify(candidate),
            JSON.stringify(job)
        );

        // --- Construct Standardized Response ---
        const successResponse: IResponse<IMatchResult & { matchedCandidateId?: string }> = {
            success: true,
            data: {
                ...matchResult,
                matchedCandidateId: useRAG ? candidate.id : undefined
            }
        };

        return NextResponse.json(successResponse, {status: 200});

    } catch (error) {
        logger.error({err: error}, 'AI Matching System Critical Error');

        const errorResponse: IResponse<null> = {
            success: false,
            data: null,
            error: 'Failed to analyze fit. Please try again later.'
        };
        return NextResponse.json(errorResponse, {status: 500});
    }
}

// --- Fetch Debug Models List ---
export async function GET() {
    const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await res.json();
    return NextResponse.json(data);
}