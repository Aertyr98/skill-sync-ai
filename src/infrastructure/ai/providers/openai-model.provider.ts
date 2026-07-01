// === INFRASTRUCTURE LAYER: OPENAI PROVIDER ===
import {openai} from '@ai-sdk/openai';
import {LanguageModel, EmbeddingModel} from 'ai';
import {IModelProvider} from '@/core/interfaces/model-provider.interface';

export class OpenAIModelProvider implements IModelProvider {
    public readonly providerName = 'openai';

    // --- Instantiate Language Model ---
    getModel(): LanguageModel {
        return openai('gpt-4o-mini');
    }

    // --- Instantiate Embedding Model ---
    getEmbeddingModel(): EmbeddingModel {
        return openai.embedding('text-embedding-3-small');
    }
}