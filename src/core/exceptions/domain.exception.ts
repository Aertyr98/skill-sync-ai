// === DOMAIN LAYER: CUSTOM EXCEPTIONS ===

// --- Base Domain Exception ---
export class DomainException extends Error {
    constructor(
        public readonly message: string,
        public readonly code: string,
        public readonly statusCode: number = 500
    ) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

// --- Resource Validation Exception ---
export class ResourceNotFoundException extends DomainException {
    constructor(resource: string, id: string) {
        super(`${resource} with ID ${id} not found`, 'RESOURCE_NOT_FOUND', 404);
    }
}