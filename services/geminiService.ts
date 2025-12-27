import { GoogleGenAI } from "@google/genai";
import { Message, Agent } from "../types";

// State to hold lazy-loaded SDK components
let BedrockRuntimeClient: any;
let InvokeModelCommand: any;
let Anthropic: any;

/**
 * Generalized AI response generator supporting multiple providers.
 */
export async function generateSingleAgentResponse(
    history: Message[], 
    agent: Agent,
    otherAgents?: Agent[]
): Promise<string> {
    try {
        if (agent.provider === 'google') {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            const contents = history.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: typeof msg.content === 'string' ? msg.content : (msg.content.text || "") }]
            }));

            const response = await ai.models.generateContent({
                model: agent.model,
                contents: contents as any,
                config: { 
                    systemInstruction: agent.config.systemInstruction,
                    temperature: agent.config.temperature,
                    maxOutputTokens: agent.config.maxTokens,
                    topP: agent.config.topP,
                    topK: agent.config.topK,
                    ...((agent.model.includes('gemini-3') || agent.model.includes('gemini-2.5')) ? { 
                        thinkingConfig: { thinkingBudget: 1024 } 
                    } : {})
                }
            });

            return response.text || "";
        }

        if (agent.provider === 'anthropic') {
            if (!Anthropic) {
                try {
                    const sdk = await import("@anthropic-ai/sdk");
                    Anthropic = sdk.default || sdk;
                } catch (e) {
                    throw new Error("Anthropic SDK failed to load. Check your internet connection or import map.");
                }
            }

            const apiKey = agent.apiKey || process.env.ANTHROPIC_API_KEY || "";
            if (!apiKey) throw new Error("Anthropic API Key is not configured.");

            const client = new Anthropic({
                apiKey: apiKey,
                dangerouslyAllowBrowser: true 
            });

            const messages = history
                .filter(msg => msg.role !== 'system')
                .map(msg => ({
                    role: msg.role === 'user' ? 'user' as const : 'assistant' as const,
                    content: typeof msg.content === 'string' ? msg.content : (msg.content.text || "")
                }));

            const response = await client.messages.create({
                model: agent.model,
                max_tokens: agent.config.maxTokens || 1024,
                temperature: agent.config.temperature,
                system: agent.config.systemInstruction,
                messages: messages
            });

            return response.content[0].type === 'text' ? response.content[0].text : "";
        }

        if (agent.provider === 'amazon') {
            if (!BedrockRuntimeClient) {
                try {
                    const sdk = await import("@aws-sdk/client-bedrock-runtime");
                    BedrockRuntimeClient = sdk.BedrockRuntimeClient;
                    InvokeModelCommand = sdk.InvokeModelCommand;
                } catch (e) {
                    throw new Error("AWS Bedrock SDK failed to initialize.");
                }
            }

            const client = new BedrockRuntimeClient({
                region: process.env.AWS_REGION || "us-east-1",
                credentials: {
                    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
                    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ""
                }
            });

            const lastMessage = history[history.length - 1];
            const promptText = typeof lastMessage.content === 'string' ? lastMessage.content : (lastMessage.content.text || "");

            // Payload structures vary between models on Bedrock.
            // This logic covers common Titan and Anthropic implementations on Bedrock.
            const isTitan = agent.model.includes('titan');
            const payload = isTitan ? {
                inputText: `${agent.config.systemInstruction}\n\nUser: ${promptText}\nAssistant:`,
                textGenerationConfig: {
                    maxTokenCount: agent.config.maxTokens,
                    temperature: agent.config.temperature,
                    topP: agent.config.topP
                }
            } : {
                anthropic_version: "bedrock-2023-05-31",
                max_tokens: agent.config.maxTokens,
                system: agent.config.systemInstruction,
                messages: [{ role: "user", content: promptText }]
            };

            const command = new InvokeModelCommand({
                modelId: agent.model,
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify(payload)
            });

            const response = await client.send(command);
            const responseBody = JSON.parse(new TextDecoder().decode(response.body));
            
            return responseBody.results?.[0]?.outputText || 
                   responseBody.content?.[0]?.text || 
                   responseBody.generation || 
                   "";
        }

        if (agent.provider === 'ai21') {
            const apiKey = agent.apiKey || process.env.AI21_API_KEY || "";
            const lastMessage = history[history.length - 1];
            const promptText = typeof lastMessage.content === 'string' ? lastMessage.content : (lastMessage.content.text || "");

            const response = await fetch(`https://api.ai21.com/studio/v1/${agent.model}/complete`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: `${agent.config.systemInstruction}\n\nUser: ${promptText}\nAssistant:`,
                    maxTokens: agent.config.maxTokens,
                    temperature: agent.config.temperature,
                    topP: agent.config.topP
                })
            });

            const data = await response.json();
            return data.completions?.[0]?.data?.text || "";
        }

        return `Inference for ${agent.model} (${agent.provider}) is pending integration logic.`;

    } catch (error: any) {
        console.error("Inference Error:", error);
        return `⚠️ Error [${agent.provider}]: ${error.message || "Model failed to respond."}`;
    }
}