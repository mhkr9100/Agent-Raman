
import { GoogleGenAI } from "@google/genai";
import { Message, Agent } from "../types";

/**
 * Generates a response from a single Gemini agent.
 * Follows @google/genai guidelines for initialization and content generation.
 */
export async function generateSingleAgentResponse(
    history: Message[], 
    agent: Agent,
    otherAgents?: Agent[]
): Promise<string> {
    try {
        if (agent.provider === 'google') {
            // Always initialize with the latest API key from environment
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            // Transform history into the format expected by the Gemini API
            const contents = history.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: typeof msg.content === 'string' ? msg.content : (msg.content.text || "") }]
            }));

            // Generate content using the recommended model and configuration
            const response = await ai.models.generateContent({
                model: agent.model,
                contents: contents as any,
                config: { 
                    systemInstruction: agent.config.systemInstruction,
                    temperature: agent.config.temperature,
                    // Use maxOutputTokens alongside thinkingBudget if reasoning is active
                    maxOutputTokens: agent.config.maxTokens,
                    topP: agent.config.topP,
                    topK: agent.config.topK,
                    // Enable thinking budget for Gemini 3 and 2.5 models for better reasoning
                    ...((agent.model.includes('gemini-3') || agent.model.includes('gemini-2.5')) ? { 
                        thinkingConfig: { thinkingBudget: 1024 } 
                    } : {})
                }
            });

            // Return the generated text response
            return response.text || "";
        }

        return "Response simulation for " + agent.model + ". In a production environment with OpenRouter, this would connect to " + agent.provider + ".";

    } catch (error: any) {
        console.error("Inference Error:", error);
        return `⚠️ Error: ${error.message || "Model failed to respond."}`;
    }
}
