// === PRESENTATION LOGIC LAYER ===
import {useState, useEffect} from 'react';
import {useChat} from '@ai-sdk/react';
import {DefaultChatTransport, type UIMessage} from 'ai';
import {logger} from "@/infrastructure/logger/logger.service";

export function useAgentChat() {
    // --- Component States ---
    const [isHydrated, setIsHydrated] = useState(false);
    const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);

    // --- Initialize AI SDK Chat ---
    const chatData = useChat({
        transport: new DefaultChatTransport({
            api: '/api/agent',
        }),
        messages: initialMessages,
    });

    // --- State Hydration ---
    useEffect(() => {
        const savedHistory = localStorage.getItem('agentChatHistory');
        if (savedHistory) {
            try {
                const parsed = JSON.parse(savedHistory);

                // 1. Drop corrupted AI states (Unfinished Tool Calls)
                const cleanHistory = parsed.filter((msg: UIMessage, index: number, arr: UIMessage[]) => {
                    if (index === arr.length - 1 && msg.role === 'assistant') {
                        const hasUnfinishedTool = msg.parts?.some(p => p.type === 'tool-call');
                        if (hasUnfinishedTool) return false;
                    }
                    return true;
                });

                setInitialMessages(cleanHistory);
                chatData.setMessages(cleanHistory);
            } catch (error) {
                console.error('Failed to parse chat history', error);
            }
        }

        // 2. Mark hydration as complete
        setIsHydrated(true);
    }, []);

    // --- Persist History on Update ---
    useEffect(() => {
        if (isHydrated && chatData.messages.length > 0) {
            localStorage.setItem('agentChatHistory', JSON.stringify(chatData.messages));
        }
    }, [chatData.messages, isHydrated]);

    // --- Centralized Side-Effects Processing ---
    useEffect(() => {
        if (chatData.error) {
            logger.error({err: chatData.error instanceof Error ? chatData.error.message : String(chatData.error)}, 'Workspace execution exception caught');
        }
    }, [chatData.error]);

    // --- Clear Workspace State ---
    const clearChat = () => {
        // 1. Purge memory and local storage
        chatData.setMessages([]);
        localStorage.removeItem('agentChatHistory');
    };

    return {
        ...chatData,
        isHydrated,
        clearChat
    };
}