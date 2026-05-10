// === DOMAIN INTERFACES ===

// --- Job Vacancy ---
export interface IJobDescription {
    id: string;
    title: string;
    company: string;
    requirements: string[];
    niceToHave?: string[];
    description: string;
}