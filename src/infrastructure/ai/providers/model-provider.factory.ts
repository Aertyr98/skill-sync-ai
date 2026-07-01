// === INFRASTRUCTURE LAYER: AI PROVIDER FACTORY ===
import {IModelProvider} from '@/core/interfaces/model-provider.interface';
import {logger} from '@/infrastructure/logger/logger.service';

// --- Strategy Pattern: Provider Registry (Hash Table) ---
export class ModelProviderFactory {
    private readonly providers: Record<string, IModelProvider> = {};

    // --- Register Strategy ---
    registerProvider(provider: IModelProvider): void {
        // 1. Register models dynamically at startup
        this.providers[provider.providerName] = provider;
    }

    // --- Resolve Strategy ---
    getProvider(providerName: string): IModelProvider {
        // 1. Execute O(1) resolution of the active model strategy
        const provider = this.providers[providerName];

        if (!provider) {
            logger.error({requestedProvider: providerName}, 'AI Provider not found in registry');
            throw new Error(`AI Provider [${providerName}] is not registered.`);
        }

        return provider;
    }
}