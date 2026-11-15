// services/geminiAgentService.ts - Gemini API integration for Agentic Architecture
// Uses the official Google Generative AI SDK for reliability and security.

import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { Agent } from '../types';
import { PRISM_SYSTEM_INSTRUCTION } from '../prism/prismConfig';

// ============================================
// API KEYS CONFIGURATION (from .env)
// ============================================

const PRISM_API_KEY = import.meta.env.VITE_GEMINI_PRISM_API_KEY || import.meta.env.VITE_GOOGLE_AI_API_KEY || '';
const AGENTS_API_KEY = import.meta.env.VITE_GEMINI_AGENTS_API_KEY || import.meta.env.VITE_GOOGLE_AI_API_KEY || '';

// ============================================
// SDK INITIALIZATION
// ============================================

const getAI = (apiKey: string) => new GoogleGenerativeAI(apiKey);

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
    model: 'gemini-2.0-flash',
    temperature: 0.7,
    maxOutputTokens: 4096,
    topP: 0.95
};

const PRISM_CONFIG: GeminiConfig = {
    model: 'gemini-2.0-flash',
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
 * Invoke Gemini API with the given prompt using the SDK
 */
export async function invokeGemini(
    prompt: string,
    config: Partial<GeminiConfig> = {},
    isPrism: boolean = false
): Promise<GeminiResponse> {
    const apiKey = isPrism ? PRISM_API_KEY : AGENTS_API_KEY;
    if (!apiKey) {
        return {
            success: false,
            response: '',
            error: 'Missing Gemini API Key. Please check your .env file.'
        };
    }

    const mergedConfig = { ...(isPrism ? PRISM_CONFIG : DEFAULT_CONFIG), ...config };
    const genAI = getAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: mergedConfig.model,
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE }
        ],
        generationConfig: {
            temperature: mergedConfig.temperature,
            maxOutputTokens: mergedConfig.maxOutputTokens,
            topP: mergedConfig.topP,
        }
    });

    try {
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        return {
            success: true,
            response: text,
            usage: {
                promptTokens: response.usageMetadata?.promptTokenCount || 0,
                completionTokens: response.usageMetadata?.candidatesTokenCount || 0
            }
        };

    } catch (error) {
        console.error("Gemini SDK Error:", error);

        // Enhance error message for debugging
        let errorMessage = error instanceof Error ? error.message : 'Gemini AI call failed';
        if (errorMessage.includes('Failed to fetch')) {
            errorMessage += ' (Possible CORS issue or API endpoint unreachable)';
        }

        return {
            success: false,
            response: '',
            error: errorMessage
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
        agent.role?.toLowerCase().includes('orchestrator') ||
        agent.id === 'prism-core';

    const result = await invokeGemini(prompt, {
        temperature: 0.3,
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

    if (PRISM_CONFIG.model.startsWith('local.')) {
        const { invokeLocalModel } = await import('./localModelService');
        const result = await invokeLocalModel({
            prompt: fullPrompt,
            model: PRISM_CONFIG.model,
            systemPrompt: PRISM_SYSTEM_INSTRUCTION || systemPrompt, // Use specific instruction if available
            temperature: PRISM_CONFIG.temperature
        });

        return {
            success: result.success,
            response: result.response || '',
            error: result.error,
            usage: {
                promptTokens: result.inputTokens || 0,
                completionTokens: result.outputTokens || 0
            }
        };
    }

    return invokeGemini(fullPrompt, PRISM_CONFIG, true);
}

/**
 * Stream response from Gemini using the SDK
 */
export async function* streamGemini(
    prompt: string,
    config: Partial<GeminiConfig> = {},
    isPrism: boolean = false
): AsyncGenerator<string, void, unknown> {
    const apiKey = isPrism ? PRISM_API_KEY : AGENTS_API_KEY;
    if (!apiKey) {
        yield `[Error: Missing API Key]`;
        return;
    }

    const mergedConfig = { ...(isPrism ? PRISM_CONFIG : DEFAULT_CONFIG), ...config };
    const genAI = getAI(apiKey);
    const model = genAI.getGenerativeModel({ model: mergedConfig.model });

    try {
        const result = await model.generateContentStream(prompt);

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            if (chunkText) yield chunkText;
        }

    } catch (error) {
        console.error("Gemini Streaming Error:", error);
        yield `[Error: ${error instanceof Error ? error.message : 'Stream failed'}]`;
    }
}
