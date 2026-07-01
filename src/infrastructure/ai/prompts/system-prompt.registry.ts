// === INFRASTRUCTURE LAYER: PROMPT REGISTRY ===
import {IPromptRegistry, PromptTemplateKey} from '@/core/interfaces/prompt-registry.interface';
import {logger} from '@/infrastructure/logger/logger.service';

export class SystemPromptRegistry implements IPromptRegistry {
    // --- O(1) Prompt Storage ---
    private readonly prompts: Record<PromptTemplateKey | 'USER_EVALUATION_PROMPT', string> = {
        AGENT_SYSTEM_PROMPT: `
            You are an expert AI Technical Recruiter.
            
            # STRICT OPERATIONAL PROTOCOLS:
            1. IF matching candidates to a specific vacancy ID/Title: Call 'searchAndEvaluateCandidates'.
            2. IF asked to find the best job for a specific candidate: Call 'findBestJobsForCandidate'.
            3. IF searching for specific skills generically: Formulate a RICH sentence for 'searchVectorDB'.
            4. IF listing candidates or jobs in the system: Call the respective tool with appropriate pagination. IF the tool response says 'hasNextPage: true', you MUST ask the user if they want to see the next page.
            5. IF searching for job details: Call 'getJobDetails'.

            # HARD GUARDRAILS:
            - NEVER expose raw database IDs (e.g., 'c1', 'j1') to the user. Use bullet points with Names or Job Titles instead.
            - NEVER hallucinate data.
        `,
        CANDIDATE_EVALUATION_PROMPT: `
            You are an expert IT Recruiter and AI matching system. 
            Evaluate the candidate's profile against a job description.
            CRITICAL INSTRUCTION: You MUST return ONLY a raw JSON object. 
            Do NOT include markdown formatting like \`\`\`json. 
            Do NOT write any text before or after the JSON.
            Keep "pros" to max 4 items, "cons" to max 3 items. Recommendation max 3 sentences.
        `,
        USER_EVALUATION_PROMPT: `
            Evaluate the following candidate against the job description.
            CANDIDATE JSON:
            {{candidateData}}
            JOB JSON:
            {{jobData}}
        `
    };

    // --- Retrieve Static System Prompt ---
    getSystemPrompt(key: PromptTemplateKey): string {
        const prompt = this.prompts[key];
        if (!prompt) {
            logger.error({key}, 'Prompt template not found in registry');
            throw new Error(`Prompt template [${key}] is missing.`);
        }
        return prompt;
    }

    // --- Compile Dynamic User Prompt ---
    compileUserPrompt(key: PromptTemplateKey | 'USER_EVALUATION_PROMPT', variables: Record<string, string>): string {
        let prompt = this.prompts[key];
        if (!prompt) throw new Error(`Prompt template [${key}] is missing.`);

        // 1. Iterate over keys and replace template placeholders
        for (const [variable, value] of Object.entries(variables)) {
            prompt = prompt.replace(new RegExp(`{{${variable}}}`, 'g'), value);
        }
        return prompt;
    }
}