// === INFRASTRUCTURE LAYER: COMPOSITION ROOT ===
import {container} from './container';
import {logger} from '@/infrastructure/logger/logger.service';
import {MatchCandidateUseCase} from '@/app/use-cases/match-candidate.use-case'

// --- Services ---
import {GenerativeAIService} from '../ai/services/generative-ai.service';
import {PineconeService} from '../vector-db/pinecone.service';
import {JobService} from '../db/job.service';
import {CandidateService} from '../db/candidate.service';
import {AgentService} from '../ai/services/agent.service';

// --- Providers (Strategy Pattern) ---
import {ModelProviderFactory} from '../ai/providers/model-provider.factory';
import {GeminiModelProvider} from '../ai/providers/gemini-model.provider';
import {OpenAIModelProvider} from '../ai/providers/openai-model.provider';

// --- Prompts ---
import {SystemPromptRegistry} from '../ai/prompts/system-prompt.registry';

// --- Skills (Tools) ---
import {SearchVectorTool} from '../ai/tools/search-vector.tool';
import {EvaluateCandidateTool} from '../ai/tools/evaluate-candidate.tool';
import {GetAvailableJobsTool} from '../ai/tools/get-available-jobs.tool';
import {GetJobDetailsTool} from '../ai/tools/get-job-details.tool';
import {SearchAndEvaluateCompositeTool} from '../ai/tools/search-evaluate-composite.tool';
import {GetAllCandidatesTool} from '../ai/tools/get-all-candidates.tool';
import {FindBestJobsTool} from '../ai/tools/find-best-jobs.tool';

// 1. Ensure file is imported early in the application lifecycle

// --- Setup AI Providers Factory (Strategy Pattern) ---
const providerFactory = new ModelProviderFactory();
providerFactory.registerProvider(new GeminiModelProvider());
providerFactory.registerProvider(new OpenAIModelProvider());

// --- Initialize Registry ---
const promptRegistry = new SystemPromptRegistry();

// --- Initialize Core Services ---
const aiService = new GenerativeAIService(providerFactory, promptRegistry, 'gemini');
const vectorDb = new PineconeService();
const jobService = new JobService();
const candidateService = new CandidateService();

// --- Initialize Skills ---
const skills = [
    new SearchVectorTool(aiService, vectorDb),
    new EvaluateCandidateTool(aiService),
    new GetAvailableJobsTool(jobService),
    new GetJobDetailsTool(jobService),
    new SearchAndEvaluateCompositeTool(aiService, vectorDb, jobService),
    new GetAllCandidatesTool(candidateService),
    new FindBestJobsTool(aiService, jobService, candidateService)
];

// === USE CASES INITIALIZATION ===
const matchCandidateUseCase = new MatchCandidateUseCase(
    aiService,
    vectorDb,
    jobService,
    candidateService
);

// --- Initialize Agent ---
// 1. Inject Factory setting gemini as default
const agentService = new AgentService(providerFactory, promptRegistry, skills, 'gemini');
// const agentService = new AgentService(modelProvider, skills);

// === DEPENDENCY INJECTION REGISTRY ===
container.register('ModelProviderFactory', providerFactory);
container.register('PromptRegistry', promptRegistry);
container.register('AIService', aiService);
container.register('VectorDbService', vectorDb);
container.register('JobService', jobService);
container.register('CandidateService', candidateService);
container.register('AgentService', agentService);
container.register('MatchCandidateUseCase', matchCandidateUseCase);

logger.info('DI Container successfully bootstrapped and loaded into memory.');