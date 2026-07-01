// === SEARCH VECTOR TOOL STRATEGY ===
import * as z from 'zod';
import {IAgentSkill, IToolContext} from '@/core/interfaces/agent-tool.interface';
import {PineconeService} from '@/infrastructure/vector-db/pinecone.service';
import {IAIService} from '@/core/interfaces/ai-service.interface';
import {logger} from '@/infrastructure/logger/logger.service';

export class SearchVectorTool implements IAgentSkill {
    public readonly name = 'searchVectorDB';
    public readonly description = 'Search Pinecone vector database for candidate profiles.';

    constructor(
        private aiService: IAIService,
        private vectorDb: PineconeService
    ) {
    }

    // --- Expose Validation Schema ---
    getSchema() {
        return {
            keyword: z.string().describe('A full, rich semantic sentence describing the desired candidate profile (e.g., "A DevOps engineer with strong experience in AWS and cloud infrastructure") rather than a single word.')
        };
    }

    // --- Skill Execution Logic ---
    async execute(input: { keyword: string }, context?: IToolContext) {
        try {
            logger.info({tool: this.name, keyword: input.keyword}, 'Querying Pinecone vectors');

            // 1. Convert keyword to vector
            const vector = await this.aiService.generateEmbedding(input.keyword);

            // 2. Search database
            const matches = await this.vectorDb.searchSimilar(vector, 2);

            if (!matches || matches.length === 0) {
                logger.warn({keyword: input.keyword}, 'Pinecone returned no results');
                return [];
            }

            logger.info({matchesCount: matches.length}, 'Pinecone returned results');
            return matches;
        } catch (error) {
            logger.error({err: error, keyword: input.keyword}, 'Vector search failed');
            return [];
        }
    }
}