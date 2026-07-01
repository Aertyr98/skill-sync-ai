// === INFRASTRUCTURE LAYER: DI CONTAINER ===
import {IDIContainer} from '@/core/interfaces/di-container.interface';
import {logger} from '@/infrastructure/logger/logger.service';

class DIContainer implements IDIContainer {
    // 1. Maintain Hash Table for O(1) dependency resolution
    private dependencies = new Map<string, unknown>();

    // --- Register a Singleton Instance ---
    register<T>(key: string, instance: T): void {
        if (this.dependencies.has(key)) {
            logger.warn({key}, 'Overwriting existing dependency in DI container');
        }
        this.dependencies.set(key, instance);
        logger.info({key}, 'Dependency registered');
    }

    // --- Resolve a Dependency ---
    resolve<T>(key: string): T {
        const instance = this.dependencies.get(key);
        if (!instance) {
            logger.error({key}, 'Dependency resolution failed');
            throw new Error(`Dependency [${key}] not found in DI container`);
        }
        return instance as T;
    }
}

// Export as a Singleton
export const container = new DIContainer();