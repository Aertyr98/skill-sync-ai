// === PRESENTATION LAYER: MAIN DASHBOARD ===
"use client";

import {useState, useEffect} from 'react';
import ManualMatcher from '@/features/manual-match/components/ManualMatcher';
import AgentChat from '@/features/agent-chat/components/AgentChat';

export default function SkillSyncDashboard() {
    const [activeTab, setActiveTab] = useState<'manual' | 'agent'>('manual');
    const [isMounted, setIsMounted] = useState(false);

    // --- Global Hydration & State Recovery ---
    useEffect(() => {
        const savedTab = localStorage.getItem('skillSync_activeTab') as 'manual' | 'agent';
        if (savedTab) {
            setActiveTab(savedTab);
        }
        setIsMounted(true);
    }, []);

    // --- Tab Switch Strategy ---
    const handleTabChange = (tab: 'manual' | 'agent') => {
        setActiveTab(tab);
        localStorage.setItem('skillSync_activeTab', tab);
    };

    return (
        <>
            {/* === INITIAL LOADING OVERLAY (Splash Screen) === */}
            <div
                className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50 dark:bg-[#121212] transition-opacity duration-500 ease-in-out ${
                    !isMounted ? 'opacity-100' : 'opacity-0 pointer-events-none'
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

            {/* === MAIN LAYOUT === */}
            <div className="min-h-screen bg-gray-50 dark:bg-[#121212] p-8 font-sans text-gray-900 dark:text-gray-100">
                {/* --- Global Header & Tabs --- */}
                <header className="mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                                SkillSync AI
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">
                                AI-Driven Candidate Matching Dashboard
                            </p>
                        </div>

                        {/* Tabs Switcher */}
                        <div className="flex bg-gray-200 dark:bg-[#1e1e1e] p-1 rounded-lg w-fit shadow-inner">
                            <button
                                onClick={() => handleTabChange('manual')}
                                className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 flex items-center gap-2 ${
                                    activeTab === 'manual'
                                        ? 'bg-white dark:bg-[#2a2a2a] shadow-sm text-blue-600 dark:text-blue-400'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                🎯 Manual RAG
                            </button>
                            <button
                                onClick={() => handleTabChange('agent')}
                                className={`px-4 py-2 text-sm font-semibold rounded-md transition-all duration-200 flex items-center gap-2 ${
                                    activeTab === 'agent'
                                        ? 'bg-white dark:bg-[#2a2a2a] shadow-sm text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                🤖 AI Agent (Tool Calling)
                            </button>
                        </div>
                    </div>
                </header>

                {/* --- Main Content Area --- */}
                <main>
                    {activeTab === 'manual' ? <ManualMatcher/> : <AgentChat/>}
                </main>
            </div>
        </>
    );
}