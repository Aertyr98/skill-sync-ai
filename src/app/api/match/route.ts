// === APPLICATION API LAYER ===

import { NextRequest, NextResponse } from 'next/server';
import { MOCK_CANDIDATES, MOCK_JOBS } from '@/core/mocks/database.mock';
import { GeminiService } from '@/infrastructure/ai/gemini.service';

// --- Initialize AI Strategy ---
// Using GeminiService as the concrete implementation (can be swapped to OpenAIService)
const aiService = new GeminiService();

// --- POST: Match Candidate to Job ---
export async function POST(req: NextRequest) {
    try {
        // 1. Extract IDs from the frontend request payload
        const body = await req.json();
        const { candidateId, jobId } = body;

        if (!candidateId || !jobId) {
            return NextResponse.json({ error: 'candidateId and jobId are required' }, { status: 400 });
        }

        // 2. Fetch records from the Mock Database (Domain Layer)
        const candidate = MOCK_CANDIDATES.find(c => c.id === candidateId);
        const job = MOCK_JOBS.find(j => j.id === jobId);

        if (!candidate) return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
        if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

        // 3. Delegate analysis to the AI Service (passing data as stringified JSON)
        const matchResult = await aiService.analyzeFit(
            JSON.stringify(candidate),
            JSON.stringify(job)
        );

        // 4. Return the structured AI response to the client
        return NextResponse.json(matchResult, { status: 200 });

    } catch (error) {
        console.error('AI Matching Error:', error);
        return NextResponse.json(
            { error: 'Failed to analyze fit. Please try again later.' },
            { status: 500 }
        );
    }
}

// --- GET: DEBUG MODELS LIST ---
export async function GET() {
    const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
    const data = await res.json();
    return NextResponse.json(data);
}