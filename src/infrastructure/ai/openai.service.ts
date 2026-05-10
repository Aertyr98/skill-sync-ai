// === AI STRATEGY IMPLEMENTATION ===

import {generateObject} from 'ai';
import {openai} from '@ai-sdk/openai';
import {z} from 'zod';
import {IAIService, IMatchResult} from '@/core/interfaces/ai-service.interface';

export class OpenAIService implements IAIService {
    // --- Analyze Fit using OpenAI (ChatGPT) ---
    async analyzeFit(candidateData: string, jobData: string): Promise<IMatchResult> {

        const systemPrompt = `
            You are an expert IT Recruiter and AI matching system. 
            Your task is to evaluate a candidate's profile against a job description.
            Be objective, strict, and highly analytical. 
            Pay special attention to borderline cases (e.g., if a candidate has missing skills but strong adjacent experience).
            You MUST return a structured JSON response.
            `;
        const userPrompt =
            `
            Evaluate the following candidate against the job description.
            
            CANDIDATE JSON:
            ${candidateData}
            
            JOB JSON:
            ${jobData}
        `;

        const {object} = await generateObject({
            model: openai('gpt-4o-mini'),
            system: systemPrompt,
            prompt: userPrompt,
            schema: z.object({
                score: z.number(),
                pros: z.array(z.string()),
                cons: z.array(z.string()),
                recommendation: z.string()
            }),
        });

        return object as IMatchResult;
    }
}