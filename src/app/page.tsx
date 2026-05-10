// === PRESENTATION LAYER ===
"use client";

import { MOCK_CANDIDATES, MOCK_JOBS } from '@/core/mocks/database.mock';
import { useMatchAnalysis } from '@/hooks/useMatchAnalysis';

export default function SkillSyncDashboard() {
  const {
    selectedJob, setSelectedJob,
    selectedCandidate, setSelectedCandidate,
    loading, result, errorMsg,
    isSelectionChanged, handleAnalyze, clearResult
  } = useMatchAnalysis();

  return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#121212] p-8 font-sans text-gray-900 dark:text-gray-100 transition-colors">
        {/* --- Header --- */}
        <header className="mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">SkillSync AI</h1>
          <p className="text-gray-500 dark:text-gray-400">AI-Driven Candidate Matching Dashboard</p>
        </header>

        {/* --- Main Grid --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* 1 COLUMN: JOBS */}
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 sticky top-0 bg-white dark:bg-[#1e1e1e] pb-2 z-10">1. Select Job</h2>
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

          {/* 2 COLUMN: CANDIDATES */}
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 sticky top-0 bg-white dark:bg-[#1e1e1e] pb-2 z-10">2. Select Candidate</h2>
            <div className="space-y-3">
              {MOCK_CANDIDATES.map(candidate => (
                  <div
                      key={candidate.id}
                      onClick={() => setSelectedCandidate(candidate.id)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          selectedCandidate === candidate.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
                              : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-500'
                      }`}
                  >
                    <h3 className="font-medium text-sm text-gray-900 dark:text-white">{candidate.fullName}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{candidate.role}</p>
                  </div>
              ))}
            </div>
          </div>

          {/* 3 COLUMN: AI ANALYSIS */}
          <div className="bg-white dark:bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">3. Match Analysis</h2>
              {result && (
                  <button onClick={clearResult} className="text-xs text-gray-500 hover:text-red-500 transition-colors">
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
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400 text-center font-medium">{errorMsg}</p>
                </div>
            )}

            {result && !errorMsg && (
                <div className="mt-6 flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">

                  {/* Warning if selection changed */}
                  {isSelectionChanged && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg flex items-start gap-2">
                        <span className="text-yellow-600 dark:text-yellow-500">⚠️</span>
                        <p className="text-xs text-yellow-700 dark:text-yellow-400 leading-relaxed">
                          Showing previous analysis. Click <b>Analyze</b> to update for the newly selected candidate/job.
                        </p>
                      </div>
                  )}

                  {/* Score Ring */}
                  <div className={`flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-[#2a2a2a] rounded-lg border border-gray-100 dark:border-gray-700 ${isSelectionChanged ? 'opacity-50' : ''}`}>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Match Score</span>
                    <div className={`text-4xl font-bold ${result.score > 75 ? 'text-green-600 dark:text-green-400' : result.score > 50 ? 'text-yellow-600 dark:text-yellow-500' : 'text-red-600 dark:text-red-400'}`}>
                      {result.score}%
                    </div>
                  </div>

                  {/* Pros */}
                  <div className={isSelectionChanged ? 'opacity-50' : ''}>
                    <h4 className="font-semibold text-green-700 dark:text-green-400 flex items-center mb-2">
                      <span className="mr-2">✓</span> Strengths
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                      {result.pros.map((pro, idx) => (
                          <li key={idx} className="bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded border border-green-100 dark:border-green-800/50">{pro}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Cons */}
                  {result.cons.length > 0 && (
                      <div className={isSelectionChanged ? 'opacity-50' : ''}>
                        <h4 className="font-semibold text-red-700 dark:text-red-400 flex items-center mb-2">
                          <span className="mr-2">✗</span> Missing / Weaknesses
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                          {result.cons.map((con, idx) => (
                              <li key={idx} className="bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded border border-red-100 dark:border-red-800/50">{con}</li>
                          ))}
                        </ul>
                      </div>
                  )}

                  {/* Recommendation */}
                  <div className={`bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800/50 ${isSelectionChanged ? 'opacity-50' : ''}`}>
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
  );
}