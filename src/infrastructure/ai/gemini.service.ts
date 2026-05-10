// === AI STRATEGY IMPLEMENTATION ===

import {generateObject} from 'ai';
import {google} from '@ai-sdk/google';
import {z} from 'zod';
import {IAIService, IMatchResult} from '@/core/interfaces/ai-service.interface';

export class GeminiService implements IAIService {
    // --- Analyze Fit using Google Gemini ---
    async analyzeFit(candidateData: string, jobData: string): Promise<IMatchResult> {

        // 1. Define System Prompt (Role and strict behavior)
        const systemPrompt = `
            You are an expert IT Recruiter and AI matching system. 
            Your task is to evaluate a candidate's profile against a job description.
            Be objective, strict, and highly analytical. 
            Pay special attention to borderline cases (e.g., if a candidate has missing skills but strong adjacent experience).
            You MUST return a structured JSON response.
        `;

        // 2. Construct User Prompt with payload
        const userPrompt = `
            Evaluate the following candidate against the job description.
            
            CANDIDATE JSON:
            ${candidateData}
            
            JOB JSON:
            ${jobData}
        `;

        // 3. Invoke AI with strict Zod schema constraints (Structured Output mode)
        const {object} = await generateObject({
            model: google('gemini-2.5-flash'),
            system: systemPrompt,
            prompt: userPrompt,
            schema: z.object({
                score: z.number().min(0).max(100).describe('Match percentage from 0 to 100'),
                pros: z.array(z.string()).describe('List of 2-4 strong points or matching skills'),
                cons: z.array(z.string()).describe('List of 1-3 missing skills or weak points'),
                recommendation: z.string().describe('Short final verdict or advice for the hiring manager')
            }),
        });

        // 4. Return strongly-typed result based on the interface
        return object as IMatchResult;
    }
}