// === COMPOSITE TOOL: SEARCH & EVALUATE ===
// import { tool } from 'ai';
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {IAIService} from '@/core/interfaces/ai-service.interface';
import {IVectorDbService} from '@/core/interfaces/vector-db.interface';
import {JobService} from '@/infrastructure/db/job.service';
import {logger} from '@/infrastructure/logger/logger.service';

export class SearchAndEvaluateCompositeTool implements IAgentSkill {
    public readonly name = 'searchAndEvaluateCandidates';
    public readonly description = 'Searches the vector database for candidates and concurrently evaluates their fit against a job in one step.';

    constructor(
        private aiService: IAIService,
        private vectorDb: IVectorDbService,
        private jobService: JobService
    ) {
    }


    // --- Expose Validation Schema ---
    getSchema() {
        return {
            keyword: z.string().describe('A full, rich semantic sentence describing the desired candidate profile (e.g., "A DevOps engineer with strong experience in AWS and cloud infrastructure") rather than a single word.'),
            jobId: z.string().describe('Job ID to evaluate candidates against')
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { keyword: string; jobId: string }, context?: IToolContext) {
        try {
            logger.info({
                tool: this.name,
                keyword: input.keyword,
                jobId: input.jobId
            }, 'Initiating composite search and batch evaluation');

            const job = this.jobService.getJobById(input.jobId);
            if (!job) return {error: `Job ${input.jobId} not found.`};

            let matches;
            try {
                // 1. Vector Search execution with specific try/catch for Network isolation
                const vector = await this.aiService.generateEmbedding(input.keyword);
                matches = await this.vectorDb.searchSimilar(vector, 3);
            } catch (dbError) {
                logger.error({err: dbError}, 'Pinecone Vector DB connection failed');
                // 2. Graceful Degradation for LLM
                return {
                    error: "Vector Database is currently unavailable due to network or rate limit issues.",
                    suggestion: "Please apologize to the user and suggest falling back to manual candidate search via 'getAllCandidates'."
                };
            }

            if (!matches || matches.length === 0) {
                return {message: "No matching profiles found in the database."};
            }

            // 3. Concurrent LLM Evaluation
            const evaluatedCandidates = await this.aiService.analyzeMultiple(matches, job);

            // 4. Filter Thresholds
            const viableCandidates = evaluatedCandidates.filter(c =>
                c.match && c.match.isLowMatch !== true
            );

            logger.info({totalFound: matches.length, viable: viableCandidates.length}, 'Composite evaluation complete');

            return {
                analyzedCount: matches.length,
                viableCandidates
            };
        } catch (error) {
            logger.error({err: error, keyword: input.keyword}, 'Composite tool execution failed');
            return {error: 'System encountered an internal exception.'};
        }
    }
}