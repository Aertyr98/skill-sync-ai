// === PRESENTATION LAYER: TOOL CHAIN ACCORDION ===
import {useState} from 'react';
import {ChevronDown, ChevronRight, CheckCircle2, Loader2, AlertTriangle, Wrench} from 'lucide-react';

const TOOL_DISPLAY_NAMES: Record<string, string> = {
    getAvailableJobs: "Fetching job positions",
    getJobDetails: "Analyzing job specifications",
    searchVectorDB: "Scanning Vector DB",
    evaluateCandidate: "Processing candidate match",
    searchAndEvaluateCandidates: "Vector Search & Batch Evaluation",
    getAllCandidates: "Retrieving candidate database"
};

interface ToolChainAccordionProps {
    parts: any[];
}

export function ToolChainAccordion({parts}: ToolChainAccordionProps) {
    const [isOpen, setIsOpen] = useState(false);

    // 1. O(N) Filter to extract only tool-related parts
    const toolParts = parts.filter(p => p.type.startsWith('tool-'));
    if (toolParts.length === 0) return null;

    // 2. Determine aggregate state
    const isProcessing = toolParts.some(p => p.state === 'input-streaming' || p.state === 'input-available');
    const hasWarning = toolParts.some(p => {
        const name = p.type.substring(5);
        return (name === 'evaluateCandidate' || name === 'searchAndEvaluateCandidates') && p.result?.isLowMatch === true;
    });

    // 3. UI configuration based on state
    const StatusIcon = isProcessing ? Loader2 : (hasWarning ? AlertTriangle : CheckCircle2);

    // Minimalist approach: replace green with neutral gray/white for success state
    const statusColor = isProcessing
        ? 'text-blue-500'
        : (hasWarning ? 'text-yellow-500' : 'text-gray-500 dark:text-gray-400');

    const headerText = isProcessing ? 'Agent is thinking and searching...' : 'Agent finished reasoning';
    return (
        <div className="w-full max-w-sm mt-2 ml-1">
            {/* --- Accordion Header --- */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <StatusIcon className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''} ${statusColor}`}/>
                    <span>{headerText}</span>
                </div>
                {isOpen ? <ChevronDown className="w-3.5 h-3.5 opacity-70"/> :
                    <ChevronRight className="w-3.5 h-3.5 opacity-70"/>}
            </button>

            {/* --- Accordion Content (Tool Logs) --- */}
            {isOpen && (
                // Reduced padding, removed border-top
                <div className="py-2 pl-6 space-y-3">
                    {toolParts.map((part, index) => {
                        const toolName = part.type.substring(5);
                        const displayName = TOOL_DISPLAY_NAMES[toolName] || toolName;
                        const isToolProcessing = part.state === 'input-streaming' || part.state === 'input-available';
                        const isLowMatch = (toolName === 'evaluateCandidate' || toolName === 'searchAndEvaluateCandidates') && part.result?.isLowMatch === true;

                        return (
                            <div key={index} className="flex flex-col gap-1 text-xs">
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                    {isToolProcessing ? (
                                        <Loader2 className="w-3 h-3 animate-spin text-blue-500"/>
                                    ) : (
                                        <Wrench className="w-3 h-3 text-gray-400 dark:text-gray-500"/>
                                    )}
                                    <span className={isToolProcessing ? 'animate-pulse' : ''}>
                                        {displayName}
                                    </span>
                                </div>

                                {/* Inner Warning for specific tool */}
                                {isLowMatch && part.state === 'result' && (
                                    <div
                                        className="ml-5 flex items-start gap-1.5 text-yellow-600 dark:text-yellow-500 font-medium bg-yellow-50 dark:bg-yellow-900/20 p-1.5 rounded border border-yellow-100 dark:border-yellow-800/50">
                                        <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0"/>
                                        <span>Candidate rejected by Guardrail (Score &lt; 20%).</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}