// === GET AVAILABLE JOBS TOOL STRATEGY ===
// import {tool} from 'ai';
// import * as z from 'zod';
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {JobService} from "@/infrastructure/db/job.service";
import {logger} from '@/infrastructure/logger/logger.service';

export class GetAvailableJobsTool implements IAgentSkill {
    public readonly name = 'getAvailableJobs';
    public readonly description = 'Get a list of all open job positions.';

    constructor(private jobService: JobService) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            query: z.string().optional().describe('Search term for specific job titles or companies'),
            page: z.number().default(1).describe('Page number'),
            limit: z.number().default(5).describe('Items per page')
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { query?: string; page: number; limit: number }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, query: input.query, page: input.page}, 'Fetching paginated jobs');

            // 1. Utilize paginated repository method to protect token limits
            return this.jobService.getJobs({
                query: input.query,
                page: input.page,
                limit: input.limit
            });
        } catch (error) {
            logger.error({err: error}, 'getAvailableJobs failed');
            return {error: 'Failed to fetch jobs'};
        }
    }
}
