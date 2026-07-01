// === GET JOB DETAILS STRATEGY ===
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {JobService} from "@/infrastructure/db/job.service";
import {logger} from '@/infrastructure/logger/logger.service';

export class GetJobDetailsTool implements IAgentSkill {
    public readonly name = 'getJobDetails';
    public readonly description = 'Get requirements for a specific job.';

    constructor(private jobService: JobService) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            jobId: z.string()
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { jobId: string }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, jobId: input.jobId}, 'Fetching job specs');

            // 1. Fetch domain object by ID
            const job = this.jobService.getJobById(input.jobId);

            if (!job) return {error: "Job not found"};

            return job;
        } catch (error) {
            logger.error({err: error}, 'getJobDetails failed');
            return {error: 'Failed to fetch job details'};
        }
    }
}