// === AI STRATEGY IMPLEMENTATION ===

import {generateText, embed, Output} from 'ai';
import {openai} from '@ai-sdk/openai';
import {z} from 'zod';
import {IAIService, IMatchResult} from '@/core/interfaces/ai-service.interface';
import {IEmbeddingService} from '@/core/interfaces/vector-db.interface';

// Implements both matching and embedding strategies via Vercel AI SDK
export class OpenAIService implements IAIService, IEmbeddingService {

    // --- Analyze Fit using OpenAI (ChatGPT) ---
    async analyzeFit(candidateData: string, jobData: string): Promise<IMatchResult> {

        // Define System Prompt with role and strict behavioral constraints
        const systemPrompt = `
            You are an expert IT Recruiter and AI matching system. 
            Your task is to evaluate a candidate's profile against a job description.
            Be objective, strict, and highly analytical. 
            Pay special attention to borderline cases (e.g., if a candidate has missing skills but strong adjacent experience).
            You MUST return a structured JSON response.
        `;

        // Construct User Prompt injecting JSON payloads
        const userPrompt = `
            Evaluate the following candidate against the job description.
            
            CANDIDATE JSON:
            ${candidateData}
            
            JOB JSON:
            ${jobData}
        `;

        // Invoke AI using generateText with Output schema configuration (AI SDK v6 standard)
        const {output} = await generateText({
            model: openai('gpt-4o-mini'),
            system: systemPrompt,
            prompt: userPrompt,
            output: Output.object({
                schema: z.object({
                    score: z.number().min(0).max(100).describe('Match percentage from 0 to 100'),
                    pros: z.array(z.string()).describe('List of 2-4 strong points or matching skills'),
                    cons: z.array(z.string()).describe('List of 1-3 missing skills or weak points'),
                    recommendation: z.string().describe('Short final verdict or advice for the hiring manager')
                }),
            })
        });

        // Return strongly-typed result conforming to the domain interface
        return output as IMatchResult;
    }

    // --- Generate Text Embeddings for Vector Search via OpenAI ---
    async generateEmbedding(text: string): Promise<number[]> {
        // Utilize standard small embedding model for high-performance vectorization
        const {embedding} = await embed({
            model: openai.embedding('text-embedding-3-small'),
            value: text,
        });

        return embedding;
    }
}