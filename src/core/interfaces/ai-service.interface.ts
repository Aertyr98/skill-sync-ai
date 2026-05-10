// === AI STRATEGY INTERFACES ===

// --- Match Result Structure ---
export interface IMatchResult {
    score: number;
    pros: string[];
    cons: string[];
    recommendation: string;
}

// --- Base AI Service ---
export interface IAIService {
    analyzeFit(candidate: string, job: string): Promise<IMatchResult>;
}