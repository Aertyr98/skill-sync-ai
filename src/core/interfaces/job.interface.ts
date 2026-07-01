// === DOMAIN INTERFACES ===
import {IPaginationParams, IPaginatedResponse} from './pagination.interface';

// --- Job Vacancy ---
export interface IJobDescription {
    id: string;
    title: string;
    company: string;
    requirements: string[];
    niceToHave?: string[];
    description: string;
}

// --- Formalized Repository Interface ---
export interface IJobRepository {
    getJobs(params: IPaginationParams): IPaginatedResponse<IJobDescription>;

    getJobById(id: string): IJobDescription | undefined;
}