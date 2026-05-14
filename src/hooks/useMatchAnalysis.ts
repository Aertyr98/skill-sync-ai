// === PRESENTATION LOGIC LAYER (Custom Hook) ===
import {useState, useEffect} from 'react';
import {MOCK_JOBS, MOCK_CANDIDATES} from '@/core/mocks/database.mock';
import {IMatchResult} from '@/core/interfaces/ai-service.interface';

// --- Custom Hook for Match Analysis State Management ---
export function useMatchAnalysis() {
    // Component States
    const [isHydrated, setIsHydrated] = useState(false);
    const [selectedJob, setSelectedJob] = useState(MOCK_JOBS[0].id);
    const [selectedCandidate, setSelectedCandidate] = useState(MOCK_CANDIDATES[0].id);
    const [loading, setLoading] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncStatus, setSyncStatus] = useState<'success' | 'error' | null>(null);
    const [result, setResult] = useState<IMatchResult | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [analyzedPair, setAnalyzedPair] = useState<{ jobId: string, candidateId: string } | null>(null);

    // Feature Flag for Vector DB Search Strategy
    const [useRAG, setUseRAG] = useState(false);

    // --- Hydrate from LocalStorage ---
    useEffect(() => {
        // Retrieve previously analyzed pairs and settings to maintain state across reloads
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
                setResult(JSON.parse(savedResult));
                setAnalyzedPair({jobId: savedJob, candidateId: savedCandidate});
            } catch (e) {
                console.error("Failed to parse saved result");
            }
        }

        // Signal the UI that hydration is complete to prevent flickering
        setIsHydrated(true);
    }, []);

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
        // Reset previous errors and set loading state
        setLoading(true);
        setErrorMsg(null);

        try {
            // Trigger Next.js backend endpoint with the selected strategy flag
            const res = await fetch('/api/match', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    jobId: selectedJob,
                    candidateId: selectedCandidate,
                    useRAG
                })
            });

            const data = await res.json();

            // Handle successful response and persist context to LocalStorage
            if (res.ok) {
                // Determine the actual candidate ID used for this analysis
                const finalCandidateId = useRAG && data.matchedCandidateId
                    ? data.matchedCandidateId
                    : selectedCandidate;

                if (useRAG && data.matchedCandidateId) {
                    // Auto-select the candidate found by Vector DB
                    setSelectedCandidate(data.matchedCandidateId);
                }

                setResult(data);
                setAnalyzedPair({jobId: selectedJob, candidateId: finalCandidateId});
                localStorage.setItem('skillSync_job', selectedJob);
                localStorage.setItem('skillSync_candidate', finalCandidateId);
                localStorage.setItem('skillSync_result', JSON.stringify(data));
            } else {
                setErrorMsg(data.error || 'Something went wrong on the server.');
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
        // Set syncing state to render UI loader and reset previous status
        setIsSyncing(true);
        setSyncStatus(null);

        try {
            // Call the seed endpoint to embed and upsert current mock data
            const res = await fetch('/api/seed');

            if (!res.ok) {
                setSyncStatus('error');
                setTimeout(() => setSyncStatus(null), 3000);
                return;
            }

            // Render success message and auto-hide after delay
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
        // Purge result from state and local storage
        setResult(null);
        setAnalyzedPair(null);
        localStorage.removeItem('skillSync_result');
    };

    // Compute if user selected a different pair after generating a result
    const isSelectionChanged = analyzedPair !== null &&
        (analyzedPair.jobId !== selectedJob || analyzedPair.candidateId !== selectedCandidate);

    // Expose properties and methods to the presentation layer
    return {
        isHydrated,
        selectedJob, setSelectedJob,
        selectedCandidate, handleSelectCandidate,
        loading, isSyncing, syncStatus, result, errorMsg,
        isSelectionChanged, analyzedPair, handleAnalyze, clearResult, handleSyncDB,
        useRAG, setUseRAG: handleToggleRAG
    };
}