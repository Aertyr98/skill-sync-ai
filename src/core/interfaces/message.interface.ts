// === DOMAIN: MESSAGE CONTRACTS ===

// --- Enums & Types ---
export type ChatRole = 'user' | 'assistant' | 'system' | 'tool';
export type ToolInvocationState = 'call' | 'partial-call' | 'result';

// --- Abstract Tool Invocation ---
// 1. Decoupled from external AI SDKs for clean architecture
export interface IToolInvocation {
    state: ToolInvocationState;
    toolCallId: string;
    toolName: string;
    args: Record<string, unknown>;
    result?: unknown;
}

// --- Multi-Modal Part Abstraction ---
export interface IMessagePart {
    type: string;
    text?: string;
    toolInvocation?: IToolInvocation;
}

// --- Domain Chat Message ---
export interface IChatMessage {
    id: string;
    role: ChatRole;
    // 1. Core text content
    content: string;
    // 2. Agentic reasoning & tool memory
    toolInvocations?: IToolInvocation[];
    // 3. Extended UI & multi-modal parts
    parts?: IMessagePart[];
}