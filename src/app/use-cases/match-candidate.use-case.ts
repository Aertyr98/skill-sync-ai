// === APPLICATION LAYER: USE CASES ===
import {IUseCase} from '@/core/interfaces/use-case.interface';
import {IAIService, IMatchResult} from '@/core/interfaces/ai-service.interface';
import {IVectorDbService} from '@/core/interfaces/vector-db.interface';
import {JobService} from '@/infrastructure/db/job.service';
import {CandidateService} from '@/infrastructure/db/candidate.service';
import {ResourceNotFoundException} from '@/core/exceptions/domain.exception';
import {logger} from '@/infrastructure/logger/logger.service';

export interface IMatchRequest {
    jobId: string;
    candidateId?: string;
    useRAG: boolean;
}

export interface IMatchResponse extends IMatchResult {
    matchedCandidateId?: string;
}

export class MatchCandidateUseCase implements IUseCase<IMatchRequest, IMatchResponse> {
    constructor(
        private aiService: IAIService,
        private vectorDb: IVectorDbService,
        private jobService: JobService,
        private candidateService: CandidateService
    ) {
    }

    // --- Execute Use Case Pipeline ---
    async execute(input: IMatchRequest): Promise<IMatchResponse> {
        logger.info({useRAG: input.useRAG, jobId: input.jobId}, 'Executing MatchCandidateUseCase');

        const job = this.jobService.getJobById(input.jobId);
        if (!job) throw new ResourceNotFoundException('Job', input.jobId);

        let candidate;

        // --- Strategy 1: RAG Workflow ---
        if (input.useRAG) {
            const jobQueryText = `${job.title}. Requirements: ${job.requirements.join(', ')}`;

            // 1. Convert text to vector
            const jobVector = await this.aiService.generateEmbedding(jobQueryText);

            // 2. Search Pinecone index
            const matches = await this.vectorDb.searchSimilar(jobVector, 1);
            if (matches.length === 0) throw new ResourceNotFoundException('Candidate in Vector DB', 'N/A');

            // 3. Hydrate DB metadata to Domain object
            const flatCandidate = matches[0];
            candidate = {
                id: flatCandidate.id,
                fullName: flatCandidate.fullName,
                role: flatCandidate.role,
                experienceYears: flatCandidate.experienceYears,
                summary: flatCandidate.summary,
                skills: {
                    technical: flatCandidate.technicalSkills,
                    languages: flatCandidate.languages
                },
                projects: flatCandidate.projects
            };
        }
        // --- Strategy 2: Direct Match Workflow ---
        else {
            if (!input.candidateId) throw new Error('candidateId is required without RAG');

            // 1. Fetch via generic search for MVP simplicity
            const candidateList = this.candidateService.getCandidates({page: 1, limit: 100, query: input.candidateId});
            candidate = candidateList.data.find(c => c.id === input.candidateId);

            if (!candidate) throw new ResourceNotFoundException('Candidate', input.candidateId);
        }

        // --- Execute AI Analysis ---
        const matchResult = await this.aiService.analyzeFit(
            JSON.stringify(candidate),
            JSON.stringify(job)
        );

        return {
            ...matchResult,
            matchedCandidateId: input.useRAG ? candidate.id : undefined
        };
    }
}