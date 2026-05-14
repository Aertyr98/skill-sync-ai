// === DOMAIN LOGIC TESTS ===
import { MOCK_CANDIDATES, MOCK_JOBS } from '@/core/mocks/database.mock';

describe('=== SkillSync Domain Data ===', () => {

    // --- Validate Mock Candidates ---
    it('should have Artur Kihliuk as a primary candidate with valid skills', () => {
        const artur = MOCK_CANDIDATES.find(c => c.fullName === 'Artur Kihliuk');

        expect(artur).toBeDefined();
        expect(artur?.skills.technical).toContain('TypeScript');
        expect(artur?.experienceYears).toBeGreaterThanOrEqual(4);
    });

    // --- Validate Mock Jobs ---
    it('should contain the ABCloudz AI Platform vacancy', () => {
        const job = MOCK_JOBS.find(j => j.company === 'ABCloudz');

        expect(job).toBeDefined();
        expect(job?.title).toContain('AI Platform');
    });
});