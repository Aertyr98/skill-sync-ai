// === DOMAIN: USE CASE ABSTRACTION ===

export interface IUseCase<TInput, TOutput> {
    // 1. Execute the defined business logic
    execute(input: TInput): Promise<TOutput>;
}