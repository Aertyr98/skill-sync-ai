// === INFRASTRUCTURE LAYER: UNIFIED AI SERVICE ===
import {generateText, embed, Output} from 'ai';
import {z} from 'zod';
import {
    IAIService,
    IBatchJobMatchResult,
    IBatchMatchResult,
    IMatchResult
} from '@/core/interfaces/ai-service.interface';
import {IEmbeddingService} from '@/core/interfaces/vector-db.interface';
import {IPromptRegistry} from "@/core/interfaces/prompt-registry.interface";
import {ModelProviderFactory} from '../providers/model-provider.factory';
import {logger} from '@/infrastructure/logger/logger.service';

export class GenerativeAIService implements IAIService, IEmbeddingService {
    constructor(
        private providerFactory: ModelProviderFactory,
        private promptRegistry: IPromptRegistry,
        // 1. Override default strategy via Env Vars in production
        private defaultProvider: string = 'gemini'
    ) {
    }

    // === STRATEGY RESOLUTION ===

    // --- O(1) Lookup of the active models via Factory ---
    private get activeModel() {
        return this.providerFactory.getProvider(this.defaultProvider).getModel();
    }

    private get activeEmbeddingModel() {
        return this.providerFactory.getProvider(this.defaultProvider).getEmbeddingModel();
    }

    // --- Analyze Fit (Unified Logic) ---
    async analyzeFit(candidateData: string, jobData: string): Promise<IMatchResult> {
        // 1. Fetch prompts from Registry
        const systemPrompt = this.promptRegistry.getSystemPrompt('CANDIDATE_EVALUATION_PROMPT');
        // 2. Construct User Prompt injecting JSON payloads
        const userPrompt = this.promptRegistry.compileUserPrompt('USER_EVALUATION_PROMPT', {
            candidateData,
            jobData
        });

        // 3. Invoke AI using generateText with strict schema configuration
        const {output, usage} = await generateText({
            model: this.activeModel,
            system: systemPrompt,
            prompt: userPrompt,

            // === (GUARDRAILS) ===
            temperature: 0.1,

            output: Output.object({
                schema: z.object({
                    score: z.number().min(0).max(100).describe('Match percentage from 0 to 100'),
                    pros: z.array(z.string()).describe('List of 2-4 strong points or matching skills'),
                    cons: z.array(z.string()).describe('List of 1-3 missing skills or weak points'),
                    recommendation: z.string().describe('Short final verdict or advice for the hiring manager')
                }),
            })
        });

        // 4. Log API usage and result
        logger.debug({usage, outputScore: output.score}, 'LLM Evaluation API usage and result');

        const matchResult = output as IMatchResult;

        // 5. Apply Fast Fail Threshold (O(1) logic)
        if (matchResult.score < 20) {
            matchResult.isLowMatch = true;
        }

        return matchResult;
    }

    // --- Concurrent Batch Evaluation (Microtasks Queueing) ---
    async analyzeMultiple(candidates: any[], job: any): Promise<IBatchMatchResult[]> {
        // 1. Create array of Promises for concurrent execution
        const evaluationPromises = candidates.map(async (candidate) => {
            const matchResult = await this.analyzeFit(
                JSON.stringify(candidate),
                JSON.stringify(job)
            );
            return {
                candidateId: candidate.id,
                fullName: candidate.fullName,
                role: candidate.role,
                match: matchResult
            };
        });

        // 2. Execute concurrently avoiding fail-fast behavior
        const results = await Promise.allSettled(evaluationPromises);

        // 3. Map results and handle individual rejections cleanly
        return results.map((result, index) => {
            if (result.status === 'fulfilled') {
                return result.value as IBatchMatchResult;
            } else {
                logger.error({err: result.reason, candidateId: candidates[index].id}, 'Batch evaluation failed');
                return {
                    candidateId: candidates[index].id,
                    fullName: candidates[index].fullName,
                    role: candidates[index].role,
                    match: null,
                    error: 'Evaluation failed due to provider timeout or error.'
                } as IBatchMatchResult;
            }
        });
    }

    // --- Reverse Concurrent Batch Evaluation ---
    async analyzeCandidateForJobs(candidate: any, jobs: any[]): Promise<IBatchJobMatchResult[]> {
        // 1. Evaluate candidate against multiple jobs concurrently using Microtasks
        const evaluationPromises = jobs.map(async (job) => {
            const matchResult = await this.analyzeFit(
                JSON.stringify(candidate),
                JSON.stringify(job)
            );
            return {
                jobId: job.id,
                title: job.title,
                company: job.company,
                match: matchResult
            };
        });

        const results = await Promise.allSettled(evaluationPromises);

        return results.map((result, index) => {
            if (result.status === 'fulfilled') {
                return result.value as IBatchJobMatchResult;
            } else {
                logger.error({err: result.reason, jobId: jobs[index].id}, 'Batch evaluation failed');
                return {
                    jobId: jobs[index].id,
                    title: jobs[index].title,
                    company: jobs[index].company,
                    match: null,
                    error: 'Evaluation failed due to provider timeout or error.'
                } as IBatchJobMatchResult;
            }
        });
    }

    // --- Generate Text Embeddings for Vector Search ---
    async generateEmbedding(text: string): Promise<number[]> {
        // 1. Utilize lightweight embedding model for rapid vector generation
        const {embedding} = await embed({
            model: this.activeEmbeddingModel,
            value: text,
        });

        return embedding;
    }
}