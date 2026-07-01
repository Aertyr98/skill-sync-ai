// === INFRASTRUCTURE: CANDIDATE SERVICE ===
import {MOCK_CANDIDATES} from '@/core/mocks/database.mock';
import {ICandidate} from '@/core/interfaces/candidate.interface';
import {IPaginationParams, IPaginatedResponse} from '@/core/interfaces/pagination.interface';

export class CandidateService {
    // --- Get Paginated & Filtered Candidates (O(N) Search + O(1) Slice) ---
    getCandidates(params: IPaginationParams): IPaginatedResponse<ICandidate> {
        const {page, limit, query} = params;

        // 1. Apply fuzzy search filtering
        let filteredData = MOCK_CANDIDATES;
        if (query) {
            const lowerQuery = query.toLowerCase();
            // 2. Extract only numbers for ID matching fallback
            const numericQuery = query.replace(/\D/g, '');

            filteredData = MOCK_CANDIDATES.filter(c =>
                c.fullName.toLowerCase().includes(lowerQuery) ||
                c.role.toLowerCase().includes(lowerQuery) ||
                (numericQuery && c.id.replace(/\D/g, '') === numericQuery)
            );
        }

        // 3. Calculate boundaries
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        // 4. Extract data slice
        const data = filteredData.slice(startIndex, endIndex);

        return {
            data,
            total: filteredData.length,
            page,
            limit,
            hasNextPage: endIndex < filteredData.length
        };
    }
}