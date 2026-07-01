// === INFRASTRUCTURE LAYER: GEMINI PROVIDER ===
import {google} from '@ai-sdk/google';
import {LanguageModel, EmbeddingModel} from 'ai';
import {IModelProvider} from '@/core/interfaces/model-provider.interface';

export class GeminiModelProvider implements IModelProvider {
    public readonly providerName = 'gemini';

    // --- Instantiate Language Model ---
    getModel(): LanguageModel {
        return google('gemini-2.5-flash');
    }

    // --- Instantiate Embedding Model ---
    getEmbeddingModel(): EmbeddingModel {
        return google.embedding('gemini-embedding-001');
    }
}