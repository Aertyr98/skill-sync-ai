// === AGENT TOOL ARCHITECTURE ===
// import { CoreTool } from 'ai';
// 1. Removed Vercel AI 'tool' builder. Now uses a standardized JSON Schema (MCP approach)

// --- Tool Execution Context ---
export interface IToolContext {
    userId?: string;
    sessionId?: string;
}

// --- Abstract Agent Skill / Tool ---
// 1. Uses standardized JSON Schema instead of Vercel AI builder (MCP approach)
export interface IAgentSkill<TInput = Record<string, unknown>, TOutput = unknown> {
    readonly name: string;
    readonly description: string;

    // 1. JSON Schema representation for the LLM
    getSchema(): Record<string, unknown>;

    // 2. Standardized execution method
    execute(input: TInput, context?: IToolContext): Promise<TOutput>;
}