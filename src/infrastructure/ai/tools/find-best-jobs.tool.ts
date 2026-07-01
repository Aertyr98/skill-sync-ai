// === COMPOSITE TOOL: REVERSE MATCHING ===
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {IAIService} from '@/core/interfaces/ai-service.interface';
import {JobService} from '@/infrastructure/db/job.service';
import {CandidateService} from '@/infrastructure/db/candidate.service';
import {logger} from '@/infrastructure/logger/logger.service';

export class FindBestJobsTool implements IAgentSkill {
    public readonly name = 'findBestJobsForCandidate';
    public readonly description = 'Evaluates a specific candidate against all available jobs concurrently to find the best matches. Use this when asked to find a job for a specific person.';

    constructor(
        private aiService: IAIService,
        private jobService: JobService,
        private candidateService: CandidateService
    ) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            candidateId: z.string().describe('The ID of the candidate to evaluate (e.g., "c1", "c3")')
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { candidateId: string }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, candidateId: input.candidateId}, 'Initiating reverse batch evaluation');

            // 1. Fetch Candidate in O(N)
            const candidatesList = this.candidateService.getCandidates({page: 1, limit: 100, query: input.candidateId});
            const candidate = candidatesList.data.find(c => c.id === input.candidateId);

            if (!candidate) return {error: `Candidate ${input.candidateId} not found in the system.`};

            // 2. Fetch all open jobs
            const allJobs = this.jobService.getAllJobs();

            // 3. Execute massive concurrent evaluation without blocking the Node Event Loop
            const evaluatedJobs = await this.aiService.analyzeCandidateForJobs(candidate, allJobs);

            // 4. Drop noise using guardrail
            const viableJobs = evaluatedJobs.filter(j =>
                j.match && j.match.isLowMatch !== true
            );

            // 6. Return only Top 3 to save LLM context
            viableJobs.sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0));

            logger.info({totalEvaluated: allJobs.length, viable: viableJobs.length}, 'Reverse evaluation complete');

            return {
                candidate: candidate.fullName,
                analyzedJobsCount: allJobs.length,
                topMatches: viableJobs.slice(0, 3) // Return only Top 3 to save LLM context
            };
        } catch (error) {
            logger.error({err: error, candidateId: input.candidateId}, 'Reverse composite tool failed');
            return {error: 'System encountered an internal exception while evaluating jobs.'};
        }
    }
}