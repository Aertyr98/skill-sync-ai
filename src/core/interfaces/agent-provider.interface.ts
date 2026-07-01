// === DOMAIN: AGENT PROVIDER ===
import {IChatMessage} from "@/core/interfaces/message.interface";

export interface IAgentProvider {
    // 1. Accepts pure domain messages to maintain isolation
    // 2. Returns an abstract stream response to prevent UI coupling in Domain
    processChat(messages: IChatMessage[], sessionId?: string): Promise<unknown>;
}