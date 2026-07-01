// === INFRASTRUCTURE: JOB SERVICE ===
import {MOCK_JOBS} from '@/core/mocks/database.mock';
import {IJobDescription, IJobRepository} from '@/core/interfaces/job.interface';
import {IPaginationParams, IPaginatedResponse} from '@/core/interfaces/pagination.interface';

export class JobService implements IJobRepository {

    // --- Get All Jobs Collection ---
    getAllJobs(): IJobDescription[] {
        return MOCK_JOBS;
    }

    // --- Get Paginated & Filtered Jobs (O(N) Search + O(1) Slice) ---
    getJobs(params: IPaginationParams): IPaginatedResponse<IJobDescription> {
        const {page, limit, query} = params;

        // 1. Fuzzy Search Filtering
        let filteredData = MOCK_JOBS;
        if (query) {
            const lowerQuery = query.toLowerCase();
            filteredData = MOCK_JOBS.filter(j =>
                j.title.toLowerCase().includes(lowerQuery) ||
                j.company.toLowerCase().includes(lowerQuery) ||
                j.id.toLowerCase() === lowerQuery
            );
        }

        // 2. Calculate boundaries
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        // 3. Extract slice
        const data = filteredData.slice(startIndex, endIndex);

        return {
            data,
            total: filteredData.length,
            page,
            limit,
            hasNextPage: endIndex < filteredData.length
        };
    }

    // --- Smart Fuzzy Lookup ---
    getJobById(query: string): IJobDescription | undefined {
        const lowerQuery = query.toLowerCase();

        // 1. Extract digits only for fallback ID match
        const numericQuery = query.replace(/\D/g, ''); // Extract digits only

        return MOCK_JOBS.find(j =>
            j.id.toLowerCase() === lowerQuery ||
            (numericQuery && j.id.replace(/\D/g, '') === numericQuery) ||
            j.title.toLowerCase().includes(lowerQuery) ||
            j.company.toLowerCase().includes(lowerQuery)
        );
    }
}