// === DOMAIN: PROMPT REGISTRY ===

// --- Strongly typed keys for O(1) Prompt Resolution ---
export type PromptTemplateKey =
    | 'AGENT_SYSTEM_PROMPT'
    | 'CANDIDATE_EVALUATION_PROMPT'
    | 'USER_EVALUATION_PROMPT';

export interface IPromptRegistry {
    // 1. Fetch static system instructions
    getSystemPrompt(key: PromptTemplateKey): string;

    // 2. Fetch and compile dynamic prompts with injected JSON payloads
    compileUserPrompt(key: PromptTemplateKey, variables: Record<string, string>): string;
}