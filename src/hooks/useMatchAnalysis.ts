// === PRESENTATION LOGIC LAYER (Custom Hook) ===
import { useState, useEffect } from 'react';
import { MOCK_JOBS, MOCK_CANDIDATES } from '@/core/mocks/database.mock';
import { IMatchResult } from '@/core/interfaces/ai-service.interface';

// --- Custom Hook for Match Analysis State Management ---
export function useMatchAnalysis() {
    // 1. Define Component States
    const [selectedJob, setSelectedJob] = useState(MOCK_JOBS[0].id);
    const [selectedCandidate, setSelectedCandidate] = useState(MOCK_CANDIDATES[0].id);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<IMatchResult | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [analyzedPair, setAnalyzedPair] = useState<{jobId: string, candidateId: string} | null>(null);

    // --- Hydrate from LocalStorage ---
    useEffect(() => {
        // 2. Retrieve previously analyzed pairs to maintain state across reloads
        const savedJob = localStorage.getItem('skillSync_job');
        const savedCandidate = localStorage.getItem('skillSync_candidate');
        const savedResult = localStorage.getItem('skillSync_result');

        if (savedJob) setSelectedJob(savedJob);
        if (savedCandidate) setSelectedCandidate(savedCandidate);

        if (savedResult && savedJob && savedCandidate) {
            try {
                setResult(JSON.parse(savedResult));
                setAnalyzedPair({ jobId: savedJob, candidateId: savedCandidate });
            } catch (e) {
                console.error("Failed to parse saved result");
            }
        }
    }, []);

    // --- Execute AI Matching Request ---
    const handleAnalyze = async () => {
        // 3. Reset previous errors and set loading state
        setLoading(true);
        setErrorMsg(null);

        try {
            // 4. Trigger Next.js backend endpoint
            const res = await fetch('/api/match', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ jobId: selectedJob, candidateId: selectedCandidate })
            });

            const data = await res.json();

            // 5. Handle successful response and persist to LocalStorage
            if (res.ok) {
                setResult(data);
                setAnalyzedPair({ jobId: selectedJob, candidateId: selectedCandidate });
                localStorage.setItem('skillSync_job', selectedJob);
                localStorage.setItem('skillSync_candidate', selectedCandidate);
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

    // --- Clear Current Result ---
    const clearResult = () => {
        // 6. Purge result from state and storage
        setResult(null);
        setAnalyzedPair(null);
        localStorage.removeItem('skillSync_result');
    };

    // 7. Compute if user selected a different pair after generating a result
    const isSelectionChanged = analyzedPair !== null &&
        (analyzedPair.jobId !== selectedJob || analyzedPair.candidateId !== selectedCandidate);

    // 8. Expose properties and methods to the UI component
    return {
        selectedJob, setSelectedJob,
        selectedCandidate, setSelectedCandidate,
        loading, result, errorMsg,
        isSelectionChanged, handleAnalyze, clearResult
    };
}