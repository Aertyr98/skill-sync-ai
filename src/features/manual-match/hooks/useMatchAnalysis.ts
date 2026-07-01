// === PRESENTATION LOGIC LAYER ===
import {useState, useEffect} from 'react';
import {MOCK_JOBS, MOCK_CANDIDATES} from '@/core/mocks/database.mock';
import {IMatchResult} from '@/core/interfaces/ai-service.interface';

// --- Type Guard for Match Result Validation ---
export const isValidMatchResult = (data: any): data is IMatchResult => {
    return (
        data !== null &&
        typeof data === 'object' &&
        typeof data.score === 'number' &&
        Array.isArray(data.pros) &&
        Array.isArray(data.cons) &&
        typeof data.recommendation === 'string'
    );
};

// --- Custom Hook for Match Analysis State Management ---
export function useMatchAnalysis() {
    // --- Component States ---
    const [isHydrated, setIsHydrated] = useState(false);
    const [selectedJob, setSelectedJob] = useState(MOCK_JOBS[0].id);
    const [selectedCandidate, setSelectedCandidate] = useState(MOCK_CANDIDATES[0].id);
    const [loading, setLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncStatus, setSyncStatus] = useState<'success' | 'error' | null>(null);
    const [result, setResult] = useState<IMatchResult | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [analyzedPair, setAnalyzedPair] = useState<{ jobId: string, candidateId: string } | null>(null);

    // --- Feature Flags ---
    const [useRAG, setUseRAG] = useState(false);

    // --- Hydrate from LocalStorage ---
    useEffect(() => {
        // 1. Retrieve previously analyzed pairs and settings
        const savedJob = localStorage.getItem('skillSync_job');
        const savedCandidate = localStorage.getItem('skillSync_candidate');
        const savedManualCandidate = localStorage.getItem('skillSync_manual_candidate') || savedCandidate;
        const savedResult = localStorage.getItem('skillSync_result');
        const savedUseRAG = localStorage.getItem('skillSync_useRAG') === 'true';

        setUseRAG(savedUseRAG);
        if (savedJob) setSelectedJob(savedJob);

        if (savedUseRAG) {
            setSelectedCandidate('');
        } else {
            if (savedManualCandidate) setSelectedCandidate(savedManualCandidate);
            else setSelectedCandidate(MOCK_CANDIDATES[0].id);
        }

        if (savedResult && savedJob && savedCandidate) {
            try {
                const parsed = JSON.parse(savedResult);

                // 2. Validate cache integrity using Type Guard
                if (isValidMatchResult(parsed)) {
                    setResult(parsed);
                } else if (parsed && parsed.data && isValidMatchResult(parsed.data)) {
                    // 3. Auto-recover: extract nested payload if cached data is wrapped in IResponse
                    setResult(parsed.data);
                    localStorage.setItem('skillSync_result', JSON.stringify(parsed.data));
                } else {
                    // 4. Purge corrupted data from cache
                    localStorage.removeItem('skillSync_result');
                }

                setAnalyzedPair({jobId: savedJob, candidateId: savedCandidate});
            } catch (e) {
                console.error("Failed to parse saved result");
                localStorage.removeItem('skillSync_result');
            }
        }

        // 5. Signal UI that hydration is complete to prevent flickering
        setIsHydrated(true);
    }, []);

    // --- Handle Manual Candidate Selection ---
    const handleSelectCandidate = (id: string) => {
        if (!useRAG) {
            setSelectedCandidate(id);
            localStorage.setItem('skillSync_manual_candidate', id);
        }
    };

    // --- Handle Strategy Toggle ---
    const handleToggleRAG = (checked: boolean) => {
        setUseRAG(checked);
        localStorage.setItem('skillSync_useRAG', String(checked));

        if (checked) {
            setSelectedCandidate('');
        } else {
            const lastManual = localStorage.getItem('skillSync_manual_candidate') || localStorage.getItem('skillSync_candidate');
            if (lastManual) setSelectedCandidate(lastManual);
            else setSelectedCandidate(MOCK_CANDIDATES[0].id);
        }

        if (!checked) {
            const lastManual = localStorage.getItem('skillSync_candidate');
            if (lastManual) setSelectedCandidate(lastManual);
        }
    };

    // --- Execute AI Matching Request ---
    const handleAnalyze = async () => {
        // 1. Reset previous errors and set loading state
        setLoading(true);
        setErrorMsg(null);

        try {
            // 2. Trigger Next.js backend endpoint with the selected strategy flag
            const res = await fetch('/api/match', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    jobId: selectedJob,
                    candidateId: selectedCandidate,
                    useRAG
                })
            });

            // 3. Backend wraps payload in standard IResponse envelope
            const responseData = await res.json();

            // 4. Validate HTTP status and business success flag
            if (res.ok && responseData.success) {
                // 5. Extract core domain payload from Enterprise envelope
                const matchResultPayload = responseData.data;

                const finalCandidateId = useRAG && matchResultPayload.matchedCandidateId
                    ? matchResultPayload.matchedCandidateId
                    : selectedCandidate;

                if (useRAG && matchResultPayload.matchedCandidateId) {
                    setSelectedCandidate(matchResultPayload.matchedCandidateId);
                }

                setResult(matchResultPayload);
                setAnalyzedPair({jobId: selectedJob, candidateId: finalCandidateId});

                // 6. Persist context to LocalStorage
                localStorage.setItem('skillSync_job', selectedJob);
                localStorage.setItem('skillSync_candidate', finalCandidateId);
                localStorage.setItem('skillSync_result', JSON.stringify(matchResultPayload));
            } else {
                setErrorMsg(responseData.error || 'Something went wrong on the server.');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setErrorMsg('Network error. Failed to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    // --- Trigger Vector DB Seeding ---
    const handleSyncDB = async () => {
        // 1. Set syncing state to render UI loader
        setIsSyncing(true);
        setSyncStatus(null);

        try {
            // 2. Call the seed endpoint to embed and upsert current mock data
            const res = await fetch('/api/seed');

            if (!res.ok) {
                setSyncStatus('error');
                setTimeout(() => setSyncStatus(null), 3000);
                return;
            }

            // 3. Render success message and auto-hide
            setSyncStatus('success');
            setTimeout(() => setSyncStatus(null), 3000);
        } catch (error) {
            console.error('Sync error:', error);

            // Render error message and auto-hide after delay
            console.error('Sync error:', error);
            setSyncStatus('error');
            setTimeout(() => setSyncStatus(null), 3000);
        } finally {
            setIsSyncing(false);
        }
    };

    // --- Clear Current Result ---
    const clearResult = () => {
        // 1. Purge result from state and local storage
        setResult(null);
        setAnalyzedPair(null);
        localStorage.removeItem('skillSync_result');
    };

    // --- Compute State Derivations ---
    // 1. Compute if user selected a different pair after generating a result
    const isSelectionChanged = analyzedPair !== null &&
        (analyzedPair.jobId !== selectedJob || analyzedPair.candidateId !== selectedCandidate);

    // --- Expose Hook Interface ---
    return {
        isHydrated,
        selectedJob, setSelectedJob,
        selectedCandidate, handleSelectCandidate,
        loading, isSyncing, syncStatus, result, errorMsg,
        isSelectionChanged, analyzedPair, handleAnalyze, clearResult, handleSyncDB,
        useRAG, setUseRAG: handleToggleRAG
    };
}