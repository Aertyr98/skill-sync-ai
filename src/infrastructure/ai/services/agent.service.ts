// === INFRASTRUCTURE LAYER: AGENT SERVICE ===
import {streamText, tool as vercelTool, stepCountIs, convertToModelMessages} from 'ai';
import {z} from 'zod';
import {IAgentProvider} from '@/core/interfaces/agent-provider.interface';
import {IAgentSkill} from '@/core/interfaces/agent-tool.interface';
import {IChatMessage} from '@/core/interfaces/message.interface';
import {IPromptRegistry} from '@/core/interfaces/prompt-registry.interface';
import {ModelProviderFactory} from '../providers/model-provider.factory';
import {logger} from '../../logger/logger.service';

export class AgentService implements IAgentProvider {
    // 1. Initialize Hash Table for O(1) tool resolution
    private readonly toolsRecord: Record<string, any> = {};

    constructor(
        private providerFactory: ModelProviderFactory,
        private promptRegistry: IPromptRegistry,
        skills: IAgentSkill[],
        // 1. Allows easy switching of default provider
        private defaultProvider: string = 'gemini'
    ) {
        // --- Adapter: Map Domain Skills to Vercel SDK Tools ---
        for (const skill of skills) {
            this.toolsRecord[skill.name] = vercelTool({
                description: skill.description,
                inputSchema: z.object(skill.getSchema()),
                execute: async (args: any) => skill.execute(args)
            });
        }
        logger.info({
            provider: this.providerFactory.getProvider(this.defaultProvider).getModel(),
            tools: Object.keys(this.toolsRecord)
        }, 'Agent initialized');
    }

    // --- Process Chat Request ---
    async processChat(messages: IChatMessage[], sessionId?: string) {
        logger.info({sessionId, provider: this.defaultProvider}, '🤖 Initiating Agentic Workflow');

        // --- Context Reconstruction ---
        // 1. Utilize SDK built-in conversion to flawlessly stitch tool-calls and results
        const modelMessages = await convertToModelMessages(messages as any);

        // 2. Resolve target AI Model dynamically via Factory O(1) lookup
        const activeModel = this.providerFactory.getProvider(this.defaultProvider).getModel();

        // 3. Fetch Master Prompt from Registry
        const systemPrompt = this.promptRegistry.getSystemPrompt('AGENT_SYSTEM_PROMPT');

        // 4. Trigger synchronous streamText execution
        const result = streamText({
            // model: this.modelProvider.getModel(),
            model: activeModel,
            system: systemPrompt,
            messages: modelMessages,
            tools: this.toolsRecord,

            onStepFinish: ({stepNumber, finishReason, toolCalls, toolResults}) => {
                if (finishReason === 'stop') {
                    logger.info('Agent reached natural completion state.');
                } else if (finishReason === 'tool-calls') {
                    logger.info({
                        stepNumber,
                        executedTools: toolCalls.map(t => t.toolName)
                    }, 'Agent paused reasoning to execute tools.');
                } else {
                    logger.warn({
                        finishReason,
                        stepNumber,
                        toolCallsCount: toolCalls.length,
                        toolResultsCount: toolResults.length
                    }, 'Agent halted abnormally or context limit hit.');
                }
            },

            // 5. Enforce advanced loop control to prevent infinite Event Loop blocking
            stopWhen: stepCountIs(5),
        });

        // 6. Return the stream object to the controller
        return result;
    }
}