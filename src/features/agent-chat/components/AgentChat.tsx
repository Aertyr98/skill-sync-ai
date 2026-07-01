// === PRESENTATION LAYER: AGENT CHAT ===
"use client";

import {useRef, useEffect, useState} from 'react';
import {useAgentChat} from '../hooks/useAgentChat';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {ToolChainAccordion} from './ToolChainAccordion';
import { DemoPrompts } from './DemoPrompts';
import {RefreshCw} from 'lucide-react';

export default function AgentChat() {
    // 1. Initialize custom chat hook
    const {
        messages,
        sendMessage,
        status,
        isHydrated,
        clearChat,
        stop,
        regenerate
    } = useAgentChat();

    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // --- Input State Persistence ---
    useEffect(() => {
        const savedInput = localStorage.getItem('agentChatInput');
        if (savedInput) setInput(savedInput);
    }, []);

    const handleInputChange = (val: string) => {
        setInput(val);
        localStorage.setItem('agentChatInput', val);
    };

    // --- Send Logic Wrapper ---
    const handleSendPrompt = (prompt: string) => {
        if (!prompt.trim()) return;
        // 1. Utilize standard SDK send method
        sendMessage({ text: prompt });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendPrompt(input);
        setInput('');

        // 1. Clear input cache only on successful submission
        localStorage.removeItem('agentChatInput');
    };

    // --- Auto-Scroll Orchestration ---
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [messages]);

    const isProcessing = status === 'submitted' || status === 'streaming';
    const hasMessages = messages.length > 0;
    const lastMessageIsUser = hasMessages && messages[messages.length - 1].role === 'user';

    // 1. Prevent hydration mismatch by deferring render until state is loaded
    if (!isHydrated) return null;

    return (
        <div
            className="bg-white dark:bg-[#1e1e1e] rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col h-[80vh] animate-in fade-in duration-500 overflow-hidden">
            {/* --- Chat Header --- */}
            <div
                className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#2a2a2a] flex justify-between items-center z-10">
                <div>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        🤖 AI Recruiter Agent
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Ask me to find candidates (e.g., "Show candidates for job 1")
                    </p>
                </div>

                {/* --- Quick Actions Bar --- */}
                <div className="flex items-center gap-4">

                    {/* 1. Integration of E2E Demo Prompts component */}
                    <DemoPrompts
                        onSendPrompt={handleSendPrompt}
                        isProcessing={isProcessing}
                        chatStatus={status}
                    />

                    {hasMessages && (
                        <div className="h-6 w-px bg-gray-300 dark:bg-gray-700"></div> // Separator
                    )}

                    {hasMessages && (
                        <button
                            onClick={clearChat}
                            disabled={isProcessing}
                            className="text-xs text-gray-500 hover:text-red-500 transition-colors px-3 py-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Clear Chat
                        </button>
                    )}
                </div>
            </div>

            {/* --- Messages Area --- */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                {!hasMessages ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <span className="text-4xl mb-3">👋</span>
                        <p>Active pipeline workspace initialized. Provide profile parsing query instructions.</p>
                    </div>
                ) : (
                    messages.map((m) => {
                        const isUser = m.role === 'user';
                        const textParts = m.parts.filter(p => p.type === 'text');
                        const hasTools = m.parts.some(p => p.type.startsWith('tool-'));

                        return (
                            <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                                {/* 1. Markdown Text - Render bubble ONLY if there is actual text */}
                                {textParts.length > 0 && (
                                    <div className={`max-w-[85%] px-1 py-2 ${
                                        isUser
                                            ? 'bg-blue-600 text-white rounded-2xl rounded-br-none px-5 py-4 shadow-sm'
                                            : 'bg-gray-700 rounded-2xl rounded-bl-none px-5 py-4 shadow-sm text-gray-900 dark:text-gray-100'
                                    }`}>
                                        {textParts.map((part, index) => (
                                            <div key={`text-${index}`} className="text-sm leading-relaxed">
                                                {isUser ? (
                                                    <p className="whitespace-pre-wrap">{part.text}</p>
                                                ) : (
                                                    <ReactMarkdown
                                                        remarkPlugins={[remarkGfm]}
                                                        components={{
                                                            p: ({node, ...props}) => <p
                                                                className="mb-4 last:mb-0" {...props} />,
                                                            ul: ({node, ...props}) => <ul
                                                                className="list-disc pl-5 mb-4 space-y-1.5" {...props} />,
                                                            ol: ({node, ...props}) => <ol
                                                                className="list-decimal pl-5 mb-4 space-y-1.5" {...props} />,
                                                            li: ({node, ...props}) => <li
                                                                className="pl-1" {...props} />,
                                                            strong: ({node, ...props}) => <strong
                                                                className="font-semibold text-black dark:text-white" {...props} />,
                                                            h1: ({node, ...props}) => <h1
                                                                className="text-lg font-bold mb-3 mt-5" {...props} />,
                                                            h2: ({node, ...props}) => <h2
                                                                className="text-md font-bold mb-3 mt-4" {...props} />,
                                                            h3: ({node, ...props}) => <h3
                                                                className="text-sm font-bold mb-2 mt-3 text-gray-800 dark:text-gray-200" {...props} />,

                                                            // === ENTERPRISE TABLE STYLING ===
                                                            table: ({node, ...props}) => (
                                                                <div
                                                                    className="overflow-x-auto mb-4 border border-gray-300 dark:border-gray-600 rounded-lg">
                                                                    <table
                                                                        className="w-full text-sm text-left border-collapse" {...props} />
                                                                </div>
                                                            ),
                                                            thead: ({node, ...props}) => (
                                                                <thead
                                                                    className="text-xs uppercase bg-gray-100 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 border-b border-gray-300 dark:border-gray-600" {...props} />
                                                            ),
                                                            tbody: ({node, ...props}) => <tbody
                                                                className="divide-y divide-gray-200 dark:divide-gray-700" {...props} />,
                                                            tr: ({node, ...props}) => <tr
                                                                className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors" {...props} />,
                                                            th: ({node, ...props}) => <th
                                                                className="px-4 py-3 font-semibold border-r last:border-r-0 border-gray-300 dark:border-gray-600" {...props} />,
                                                            td: ({node, ...props}) => <td
                                                                className="px-4 py-3 border-r last:border-r-0 border-gray-200 dark:border-gray-700" {...props} />,
                                                        }}
                                                    >
                                                        {part.text}
                                                    </ReactMarkdown>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* 2. Tool Chain Accordion - OUTSIDE the main bubble */}
                                {hasTools && !isUser && (
                                    <ToolChainAccordion parts={m.parts}/>
                                )}
                            </div>
                        );
                    })
                )}

                {/* Typing Indicator */}
                {isProcessing && lastMessageIsUser && (
                    <div className="flex items-start px-2 py-1">
                        <span className="flex gap-1.5">
                            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
                                  style={{animationDelay: '0.2s'}}></span>
                            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
                                  style={{animationDelay: '0.4s'}}></span>
                        </span>
                    </div>
                )}

                <div ref={messagesEndRef}/>
            </div>

            {/* --- Controls & Input Area --- */}
            <div
                className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1e1e1e] flex flex-col gap-3">

                {!isProcessing && hasMessages && (
                    <div className="flex justify-center">
                        <button
                            onClick={() => regenerate()}
                            className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                        >
                            <RefreshCw className="w-3.5 h-3.5"/>
                            Regenerate Response
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        className="flex-1 bg-gray-50 dark:bg-[#2a2a2a] border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3 outline-none transition-shadow focus:shadow-sm"
                        value={input}
                        onChange={(e) => handleInputChange(e.target.value)}
                        placeholder="Ask me to find candidates or analyze a specific job..."
                        disabled={isProcessing}
                    />

                    <button
                        type={isProcessing ? "button" : "submit"}
                        onClick={isProcessing ? () => stop() : undefined}
                        disabled={!isProcessing && !input.trim()}
                        className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                            isProcessing
                                ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 shadow-none'
                                : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md text-white disabled:opacity-50 disabled:hover:shadow-none'
                        }`}
                    >
                        {isProcessing ? 'Stop' : 'Send'}
                    </button>
                </form>
            </div>
        </div>
    );
}