// === AI MODEL PROVIDER ABSTRACTION ===
import {LanguageModel, EmbeddingModel} from 'ai';

// --- Interface for dynamically injecting AI Models (Gemini, OpenAI, Claude) ---
export interface IModelProvider {
    // 1. Unique identifier for the provider (e.g., 'gemini', 'openai')
    readonly providerName: string;

    // 2. Returns the instantiated Vercel AI SDK Language Model for text generation
    getModel(): LanguageModel;

    // 3. Returns the instantiated Vercel AI SDK Embedding Model for vector search
    getEmbeddingModel(): EmbeddingModel;
}