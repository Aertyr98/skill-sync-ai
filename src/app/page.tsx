// === PRESENTATION LAYER ===
"use client";

import {MOCK_CANDIDATES, MOCK_JOBS} from '@/core/mocks/database.mock';
import {useMatchAnalysis} from '@/hooks/useMatchAnalysis';

export default function SkillSyncDashboard() {
    const {
        isHydrated,
        selectedJob, setSelectedJob,
        selectedCandidate, handleSelectCandidate,
        loading, isSyncing, syncStatus, result, errorMsg,
        isSelectionChanged, analyzedPair, handleAnalyze, clearResult, handleSyncDB,
        useRAG, setUseRAG
    } = useMatchAnalysis();


    // Extract analyzed profiles to freeze the result context visually
    const analyzedCandidateProfile = MOCK_CANDIDATES.find(c => c.id === analyzedPair?.candidateId);
    const analyzedJobProfile = MOCK_JOBS.find(j => j.id === analyzedPair?.jobId);

    return (
        <>
            {/* === INITIAL LOADING OVERLAY (Splash Screen) === */}
            <div
                className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50 dark:bg-[#121212] transition-opacity duration-500 ease-in-out ${
                    !isHydrated ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
            >
                <div
                    className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight animate-pulse">
                    SkillSync AI
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Initializing workspace...
                </p>
            </div>

            {/* === MAIN APPLICATION CONTENT === */}
            <div className="min-h-screen bg-gray-50 dark:bg-[#121212] p-8 font-sans text-gray-900 dark:text-gray-100">

                {/* --- Header Section ---*/}
                <header
                    className="mb-8 border-b border-gray-200 dark:border-gray-800 pb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">SkillSync
                            AI</h1>
                        <p className="text-gray-500 dark:text-gray-400">AI-Driven Candidate Matching Dashboard</p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-col sm:flex-row items-center gap-4">

                        {/* Sync DB Container */}
                        <div className="flex items-center gap-3">

                            {/* Auto-hiding Status Message */}
                            {syncStatus === 'success' && (
                                <span
                                    className="text-sm font-medium text-green-600 dark:text-green-400 animate-pulse transition-opacity duration-300">
                                      Successfully synced!
                                </span>
                            )}
                            {syncStatus === 'error' && (
                                <span
                                    className="text-sm font-medium text-red-600 dark:text-red-400 animate-pulse transition-opacity duration-300">
                                      Sync failed
                                </span>
                            )}

                            {/* Sync DB Button */}
                            <button
                                onClick={handleSyncDB}
                                disabled={isSyncing}
                                className="text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 dark:bg-[#1e1e1e] dark:border-gray-700 dark:text-gray-300 dark:hover:bg-[#2a2a2a] py-2 px-4 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSyncing ? (
                                    <span
                                        className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent text-gray-600 dark:text-gray-400 rounded-full"/>
                                ) : (
                                    <span>⟳</span>
                                )}
                                {isSyncing ? 'Syncing DB...' : 'Sync Vector DB'}
                            </button>
                        </div>

                        {/* RAG Strategy Toggle */}
                        <div
                            className="flex items-center gap-3 p-2 px-3 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg w-fit">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={useRAG}
                                    onChange={(e) => setUseRAG(e.target.checked)}
                                />
                                <div
                                    className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                            </label>
                            <div>
                                <span className="text-sm font-semibold text-indigo-900 dark:text-indigo-300">RAG Auto-Match</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* --- Main Dashboard Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* 1. COLUMN: JOBS */}
                    <div
                        className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] overflow-y-auto custom-scrollbar pr-2">
                        <h2 className="text-xl font-semibold mb-4 sticky top-0 bg-white dark:bg-[#1e1e1e] pb-2 z-10">
                            1. Select Job
                        </h2>
                        <div className="space-y-3">
                            {MOCK_JOBS.map(job => (
                                <div
                                    key={job.id}
                                    onClick={() => setSelectedJob(job.id)}
                                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                                        selectedJob === job.id
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
                                            : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-500'
                                    }`}
                                >
                                    <h3 className="font-medium text-sm text-gray-900 dark:text-white">{job.title}</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{job.company}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 2. COLUMN: CANDIDATES */}
                    <div
                        className={`bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] overflow-y-auto transition-all duration-300 custom-scrollbar pr-2 ${useRAG ? 'opacity-60 pointer-events-none relative' : ''}`}>

                        <div
                            className="flex justify-between items-center mb-4 sticky top-0 bg-white dark:bg-[#1e1e1e] pb-2 z-10">
                            <h2 className="text-xl font-semibold">2. Select Candidate</h2>
                            {useRAG && (
                                <span
                                    className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 px-2 py-1 rounded">AI Selected</span>
                            )}
                        </div>

                        <div className="space-y-3">
                            {MOCK_CANDIDATES.map(candidate => (
                                <div
                                    key={candidate.id}
                                    onClick={() => handleSelectCandidate(candidate.id)}
                                    className={`p-4 rounded-lg border transition-all ${
                                        selectedCandidate === candidate.id && (!useRAG || result)
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
                                            : 'border-gray-200 dark:border-gray-700'
                                    } ${!useRAG ? 'cursor-pointer hover:border-blue-300 dark:hover:border-gray-500' : ''}`}
                                >
                                    <h3 className="font-medium text-sm text-gray-900 dark:text-white">{candidate.fullName}</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{candidate.role}</p>
                                </div>
                            ))}
                        </div>

                        {/* RAG Overlay */}
                        {useRAG && !selectedCandidate && (
                            <div
                                className="absolute inset-0 flex items-center justify-center bg-white/40 dark:bg-black/40 backdrop-blur-[1px] rounded-xl z-20">
                                <p className="text-center font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-[#2a2a2a] py-3 px-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                                    ✨ AI will scan the Vector DB <br/> to find the best match.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* 3. COLUMN: AI ANALYSIS */}
                    <div
                        className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">3. Match Analysis</h2>
                            {result && (
                                <button onClick={clearResult}
                                        className="text-xs text-gray-500 hover:text-red-500 transition-colors">
                                    Clear Result
                                </button>
                            )}
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:bg-blue-400 dark:disabled:bg-blue-800 flex justify-center items-center"
                        >
                            {loading ? (
                                <span className="animate-pulse">Thinking with AI...</span>
                            ) : (
                                'Analyze with Gemini AI'
                            )}
                        </button>

                        {errorMsg && (
                            <div
                                className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <p className="text-sm text-red-600 dark:text-red-400 text-center font-medium">{errorMsg}</p>
                            </div>
                        )}

                        {result && !errorMsg && (
                            <div className="mt-6 flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">

                                {/* Context Warning Banner */}
                                {isSelectionChanged && (
                                    <div
                                        className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg flex items-start gap-2">
                                        <span className="text-yellow-600 dark:text-yellow-500">ℹ️</span>
                                        <p className="text-xs text-yellow-700 dark:text-yellow-400 leading-relaxed">
                                            This is a previous analysis. Click <b>Analyze</b> to update the results for
                                            the current selection and mode.
                                        </p>
                                    </div>
                                )}

                                {/* Score Ring with Context Data */}
                                <div
                                    className={`flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-[#2a2a2a] rounded-lg border border-gray-100 dark:border-gray-700 ${isSelectionChanged ? 'opacity-50' : ''}`}>

                                    {/* Analyzed Profiles Display */}
                                    {analyzedCandidateProfile && analyzedJobProfile && (
                                        <div
                                            className="text-center mb-5 border-b border-gray-200 dark:border-gray-700 pb-4 w-full">
                                            <span
                                                className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest block mb-1">
                                              Job: {analyzedJobProfile.title}
                                            </span>
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                                                {analyzedCandidateProfile.fullName}
                                            </h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {analyzedCandidateProfile.role}
                                            </p>
                                        </div>
                                    )}

                                    <span
                                        className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Match Score</span>
                                    <div
                                        className={`text-5xl font-bold ${result.score > 75 ? 'text-green-600 dark:text-green-400' : result.score > 50 ? 'text-yellow-600 dark:text-yellow-500' : 'text-red-600 dark:text-red-400'}`}>
                                        {result.score}%
                                    </div>
                                </div>

                                {/* Strengths List */}
                                <div className={isSelectionChanged ? 'opacity-50' : ''}>
                                    <h4 className="font-semibold text-green-700 dark:text-green-400 flex items-center mb-2">
                                        <span className="mr-2">✓</span> Strengths
                                    </h4>
                                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                                        {result.pros.map((pro, idx) => (
                                            <li key={idx}
                                                className="bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded border border-green-100 dark:border-green-800/50">{pro}</li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Weaknesses List */}
                                {result.cons.length > 0 && (
                                    <div className={isSelectionChanged ? 'opacity-50' : ''}>
                                        <h4 className="font-semibold text-red-700 dark:text-red-400 flex items-center mb-2">
                                            <span className="mr-2">✗</span> Missing / Weaknesses
                                        </h4>
                                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                                            {result.cons.map((con, idx) => (
                                                <li key={idx}
                                                    className="bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded border border-red-100 dark:border-red-800/50">{con}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Final Recommendation */}
                                <div
                                    className={`bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800/50 ${isSelectionChanged ? 'opacity-50' : ''}`}>
                                    <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">AI Verdict</h4>
                                    <p className="text-sm text-blue-800 dark:text-blue-100 leading-relaxed">
                                        {result.recommendation}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}