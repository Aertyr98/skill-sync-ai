// === DOMAIN INTERFACES ===

// --- Candidate Profile ---
export interface ICandidate {
    id: string;
    fullName: string;
    role: string;
    experienceYears: number;
    skills: {
        technical: string[];
        languages: string[];
    };
    summary: string;
    projects?: string[];
}