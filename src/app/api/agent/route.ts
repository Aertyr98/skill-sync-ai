// === API ROUTE CONTROLLER ===
import {logger} from '@/infrastructure/logger/logger.service';
import {container} from '@/infrastructure/di/container';
import {IChatMessage, IToolInvocation, IMessagePart} from '@/core/interfaces/message.interface';
import {IAgentProvider} from '@/core/interfaces/agent-provider.interface';
import {IResponse} from '@/core/types/common.types';

// 1. Trigger DI Bootstrapping
import '@/infrastructure/di/bootstrap';

export const maxDuration = 120;

export async function POST(req: Request) {
    try {
        const {messages} = await req.json();
        logger.info({messageCount: messages?.length}, 'Received new chat request');

        // 2. Resolve Agent Provider from DI Container ($O(1) lookup)
        const agentService = container.resolve<IAgentProvider>('AgentService');

        // === ANTI-CORRUPTION LAYER ===

        // --- Map Raw UI SDK Payload to Strict Domain Contracts ---
        // 1. Map 'toolInvocations' and 'parts' to preserve the AI's agentic memory
        const domainMessages: IChatMessage[] = messages.map((m: any) => ({
            id: m.id || crypto.randomUUID(),
            role: m.role,
            content: m.content || '', // Fallback for tool-only messages
            toolInvocations: m.toolInvocations as IToolInvocation[] | undefined,
            parts: m.parts as IMessagePart[] | undefined
        }));

        // --- Execute Domain Logic ---
        const streamResult = await agentService.processChat(domainMessages);

        // === STREAM RESPONSE ===

        // --- Transform Infrastructure Result to UI Message Stream ---
        return (streamResult as any).toUIMessageStreamResponse({
            onError: (error: unknown) => {
                logger.error({err: error}, 'Stream execution error caught at edge');
                return error instanceof Error ? error.message : 'Unknown stream error';
            }
        });

    } catch (error) {
        // --- Error Handling & Logging ---
        logger.error({err: error}, 'Agent API Critical Error');

        const errorResponse: IResponse<null> = {
            success: false,
            data: null,
            error: 'Agent failed to process request'
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: {'Content-Type': 'application/json'}
        });
    }
}