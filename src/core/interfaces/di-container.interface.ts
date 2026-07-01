// === DI CONTAINER ===

// --- Dependency Tokens ---
export type DependencyToken =
    | 'JobService'
    | 'CandidateService'
    | 'VectorDbService'
    | 'ModelProviderFactory'
    | 'AIService'
    | 'AgentService'
    | 'MatchCandidateUseCase'
    | 'PromptRegistry';

export interface IDIContainer {
    register<T>(key: DependencyToken, instance: T): void;

    resolve<T>(key: DependencyToken): T;
}