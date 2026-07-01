// === PRESENTATION LAYER: DEMO PROMPTS CONTRACT ===

// --- Define the internal structure of our Test Suites ---
export interface IDemoTestCase {
    label: string;
    prompt: string;
}

export interface IDemoSuite {
    groupName: string;
    cases: IDemoTestCase[];
}

// --- Component Props Contract ---
export interface IDemoPromptsProps {
    // 1. Callback to trigger Vercel AI SDK 'append' in the parent
    onSendPrompt: (prompt: string) => void;
    // 2. Used to disable UI elements while the agent is reasoning
    isProcessing: boolean;
    // 3. Watched by the internal queue to trigger the next E2E step
    chatStatus: 'streaming' | 'submitted' | 'ready' | 'error' | string;
}