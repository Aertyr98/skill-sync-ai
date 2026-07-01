// === GET ALL CANDIDATES TOOL ===
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {CandidateService} from '@/infrastructure/db/candidate.service';
import {logger} from '@/infrastructure/logger/logger.service';

export class GetAllCandidatesTool implements IAgentSkill {
    public readonly name = 'getAllCandidates';
    public readonly description = 'Get a paginated list of all candidates in the system. Use this when asked to show all available candidates.';

    constructor(private candidateService: CandidateService) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            query: z.string().optional().describe('Search term'),
            page: z.number().default(1).describe('Page number'),
            limit: z.number().default(5).describe('Items per page')
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { query?: string; page: number; limit: number }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, query: input.query, page: input.page}, 'Fetching paginated candidates');

            // 1. Utilize paginated repository method to protect token limits
            return this.candidateService.getCandidates({
                query: input.query,
                page: input.page,
                limit: input.limit
            });
        } catch (error) {
            logger.error({err: error}, 'GetAllCandidates failed');
            return {error: 'Failed to fetch candidates'};
        }
    }
}