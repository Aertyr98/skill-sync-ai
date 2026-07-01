// === AI STRATEGY INTERFACES ===

// --- Match Result Structure ---
export interface IMatchResult {
    score: number;
    pros: string[];
    cons: string[];
    recommendation: string;
    isLowMatch?: boolean;
}

// --- Composite Result for Concurrent Processing ---
export interface IBatchMatchResult {
    candidateId: string;
    fullName: string;
    role: string;
    // 1. Value is null if evaluation fails
    match: IMatchResult | null;
    error?: string;
}

export interface IBatchJobMatchResult {
    jobId: string;
    title: string;
    company: string;
    match: IMatchResult | null;
    error?: string;
}

// --- Base AI Service ---
export interface IAIService {
    analyzeFit(candidate: string, job: string): Promise<IMatchResult>;

    analyzeMultiple(candidates: any[], job: any): Promise<IBatchMatchResult[]>;

    analyzeCandidateForJobs(candidate: any, jobs: any[]): Promise<IBatchJobMatchResult[]>;

    generateEmbedding(text: string): Promise<number[]>;
}