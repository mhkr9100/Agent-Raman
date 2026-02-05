// services/geminiAgentService.ts - Gemini API integration for Agentic Architecture
// Uses environment variables for API keys (secure)

import { Agent } from '../types';

// ============================================
// API KEYS CONFIGURATION (from .env)
// ============================================

// Prism-specific key (for orchestration) - from VITE_GEMINI_PRISM_API_KEY
const PRISM_API_KEY = import.meta.env.VITE_GEMINI_PRISM_API_KEY || '';

// General agents key - from VITE_GEMINI_AGENTS_API_KEY
const AGENTS_API_KEY = import.meta.env.VITE_GEMINI_AGENTS_API_KEY || '';

// Gemini API endpoint
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// ============================================
// MODEL CONFIGURATION
// ============================================

export interface GeminiConfig {
    model: string;
    temperature: number;
    maxOutputTokens: number;
    topP: number;
}

const DEFAULT_CONFIG: GeminiConfig = {
    model: 'gemini-1.5-flash', // Fast and capable
    temperature: 0.7,
    maxOutputTokens: 4096,
    topP: 0.95
};

const PRISM_CONFIG: GeminiConfig = {
    model: 'gemini-1.5-pro', // More capable for orchestration
    temperature: 0.5,
    maxOutputTokens: 8192,
    topP: 0.9
};

// ============================================
// API INVOCATION
// ============================================

interface GeminiResponse {
    success: boolean;
    response: string;
    error?: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
    };
}

/**
 * Invoke Gemini API with the given prompt
 */
export async function invokeGemini(
    prompt: string,
    config: Partial<GeminiConfig> = {},
    isPrism: boolean = false
): Promise<GeminiResponse> {
    const apiKey = isPrism ? PRISM_API_KEY : AGENTS_API_KEY;
    const mergedConfig = { ...(isPrism ? PRISM_CONFIG : DEFAULT_CONFIG), ...config };

    try {
        const response = await fetch(
            `${GEMINI_API_URL}/${mergedConfig.model}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    generationConfig: {
                        temperature: mergedConfig.temperature,
                        maxOutputTokens: mergedConfig.maxOutputTokens,
                        topP: mergedConfig.topP,
                    },
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                    ]
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            return {
                success: false,
                response: '',
                error: `Gemini API Error [${response.status}]: ${errorData.error?.message || response.statusText}`
            };
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        return {
            success: true,
            response: text,
            usage: {
                promptTokens: data.usageMetadata?.promptTokenCount || 0,
                completionTokens: data.usageMetadata?.candidatesTokenCount || 0
            }
        };

    } catch (error) {
        return {
            success: false,
            response: '',
            error: error instanceof Error ? error.message : 'Gemini API call failed'
        };
    }
}

/**
 * Invoke Gemini for ReAct agent reasoning
 */
export async function invokeGeminiWithReAct(
    prompt: string,
    agent: Agent
): Promise<string> {
    const isPrism = agent.name?.toLowerCase().includes('prism') ||
        agent.role?.toLowerCase().includes('orchestrator');

    const result = await invokeGemini(prompt, {
        temperature: 0.3, // Lower temperature for more consistent tool use
        maxOutputTokens: 2048
    }, isPrism);

    if (!result.success) {
        throw new Error(result.error || 'Failed to get response from Gemini');
    }

    return result.response;
}

/**
 * Invoke Gemini for Prism orchestration specifically
 */
export async function invokePrism(prompt: string, systemPrompt?: string): Promise<GeminiResponse> {
    const fullPrompt = systemPrompt
        ? `${systemPrompt}\n\n---\n\nUser: ${prompt}`
        : prompt;

    return invokeGemini(fullPrompt, PRISM_CONFIG, true);
}

/**
 * Stream response from Gemini (for real-time typing effect)
 */
export async function* streamGemini(
    prompt: string,
    config: Partial<GeminiConfig> = {},
    isPrism: boolean = false
): AsyncGenerator<string, void, unknown> {
    const apiKey = isPrism ? PRISM_API_KEY : AGENTS_API_KEY;
    const mergedConfig = { ...(isPrism ? PRISM_CONFIG : DEFAULT_CONFIG), ...config };

    try {
        const response = await fetch(
            `${GEMINI_API_URL}/${mergedConfig.model}:streamGenerateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    generationConfig: {
                        temperature: mergedConfig.temperature,
                        maxOutputTokens: mergedConfig.maxOutputTokens,
                        topP: mergedConfig.topP,
                    }
                })
            }
        );

        if (!response.ok || !response.body) {
            throw new Error(`Gemini API Error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.trim() && !line.startsWith('data:')) continue;
                const jsonStr = line.replace('data:', '').trim();
                if (!jsonStr) continue;

                try {
                    const data = JSON.parse(jsonStr);
                    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) yield text;
                } catch {
                    // Skip malformed JSON
                }
            }
        }

    } catch (error) {
        yield `[Error: ${error instanceof Error ? error.message : 'Stream failed'}]`;
    }
}
