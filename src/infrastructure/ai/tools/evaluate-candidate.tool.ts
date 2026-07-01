// === EVALUATE CANDIDATE TOOL STRATEGY ===
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {IAIService} from '@/core/interfaces/ai-service.interface';
import {logger} from '@/infrastructure/logger/logger.service';

export class EvaluateCandidateTool implements IAgentSkill {
    public readonly name = 'evaluateCandidate';
    public readonly description = 'Evaluate fit between candidate and job.';

    constructor(
        private aiService: IAIService
    ) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            candidateJson: z.string(),
            jobJson: z.string()
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { candidateJson: string; jobJson: string }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, session: context?.sessionId}, 'Evaluating Candidate');

            // 1. Trigger core domain AI analysis
            const result = await this.aiService.analyzeFit(input.candidateJson, input.jobJson);

            logger.info({score: result.score, isLowMatch: result.isLowMatch}, 'Candidate evaluated');
            return result;
        } catch (error) {
            logger.error({err: error}, 'Candidate evaluation failed');
            return {error: 'Evaluation system failure'};
        }
    }
}
