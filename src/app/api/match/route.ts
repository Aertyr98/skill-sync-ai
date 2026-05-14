// === APPLICATION API LAYER ===

import {NextRequest, NextResponse} from 'next/server';
import {MOCK_CANDIDATES, MOCK_JOBS} from '@/core/mocks/database.mock';
import {GeminiService} from '@/infrastructure/ai/gemini.service';
import {PineconeService} from '@/infrastructure/vector-db/pinecone.service';

// --- Initialize AI Strategy ---
// Using GeminiService as the concrete implementation (can be swapped to OpenAIService)
const aiService = new GeminiService();
const vectorDb = new PineconeService();

// --- Process Match Request (Supports Direct and RAG Strategies) ---
export async function POST(req: NextRequest) {
    try {
        // Extract payload from frontend
        const body = await req.json();
        const {candidateId, jobId, useRAG} = body;

        // Validate common required fields
        if (!jobId) {
            return NextResponse.json({error: 'jobId is required'}, {status: 400});
        }

        const job = MOCK_JOBS.find(j => j.id === jobId);
        if (!job) return NextResponse.json({error: 'Job not found'}, {status: 404});

        let candidate;

        // Strategy Selection based on Feature Flag
        if (useRAG) {
            // === RAG WORKFLOW (Vector Search) ===

            // Convert job requirements into a vector representation
            const jobQueryText = `${job.title}. Requirements: ${job.requirements.join(', ')}`;
            const jobVector = await aiService.generateEmbedding(jobQueryText);

            // Search Pinecone for the most relevant candidate
            const matches = await vectorDb.searchSimilar(jobVector, 1);
            if (matches.length === 0) {
                return NextResponse.json({error: 'No candidates found in Vector DB'}, {status: 404});
            }

            // Hydrate flat DB metadata back to Domain candidate structure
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
            // === STANDARD MOCK WORKFLOW (Backward Compatibility) ===

            // Strict validation for direct matching
            if (!candidateId) {
                return NextResponse.json({error: 'candidateId is required without RAG'}, {status: 400});
            }

            // Fetch candidate directly from Mock DB
            candidate = MOCK_CANDIDATES.find(c => c.id === candidateId);
            if (!candidate) return NextResponse.json({error: 'Candidate not found'}, {status: 404});
        }

        // Delegate deep analysis to the Generative AI Service
        const matchResult = await aiService.analyzeFit(
            JSON.stringify(candidate),
            JSON.stringify(job)
        );

        // Return result and inject matched ID to sync frontend selection if RAG was used
        return NextResponse.json({
            ...matchResult,
            matchedCandidateId: useRAG ? candidate.id : undefined
        }, {status: 200});

    } catch (error) {
        console.error('AI Matching Error:', error);
        return NextResponse.json(
            {error: 'Failed to analyze fit. Please try again later.'},
            {status: 500}
        );
    }
}

// --- Fetch Debug Models List ---
export async function GET() {
    const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await res.json();
    return NextResponse.json(data);
}