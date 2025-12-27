import { Message, Agent } from "../types";

// State to hold lazy-loaded SDK components
let BedrockRuntimeClient: any;
let InvokeModelCommand: any;

/**
 * Generalized AI response generator supporting multiple providers.
 */
export async function generateSingleAgentResponse(
    history: Message[], 
    agent: Agent,
    otherAgents?: Agent[]
): Promise<string> {
    try {
        // Since we are pivoting to Bedrock, Amazon provider is now primary
        if (agent.provider === 'amazon') {
            if (!BedrockRuntimeClient) {
                try {
                    const sdk = await import("@aws-sdk/client-bedrock-runtime");
                    BedrockRuntimeClient = sdk.BedrockRuntimeClient;
                    InvokeModelCommand = sdk.InvokeModelCommand;
                } catch (e) {
                    throw new Error("AWS Bedrock SDK failed to initialize. Ensure network and configuration.");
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

            let payload: any;
            const modelId = agent.model;

            // HANDLE DIFFERENT BEDROCK MODEL SCHEMAS
            if (modelId.includes('anthropic')) {
                payload = {
                    anthropic_version: "bedrock-2023-05-31",
                    max_tokens: agent.config.maxTokens,
                    system: agent.config.systemInstruction,
                    temperature: agent.config.temperature,
                    messages: history.filter(m => m.role !== 'system').map(msg => ({
                        role: msg.role === 'user' ? 'user' : 'assistant',
                        content: typeof msg.content === 'string' ? msg.content : (msg.content.text || "")
                    }))
                };
            } else if (modelId.includes('titan')) {
                payload = {
                    inputText: `${agent.config.systemInstruction}\n\nUser: ${promptText}\nAssistant:`,
                    textGenerationConfig: {
                        maxTokenCount: agent.config.maxTokens,
                        temperature: agent.config.temperature,
                        topP: agent.config.topP
                    }
                };
            } else if (modelId.includes('meta') || modelId.includes('mistral')) {
                // Generic Llama/Mistral format
                payload = {
                    prompt: `${agent.config.systemInstruction}\n\nUser: ${promptText}\nAssistant:`,
                    max_gen_len: Math.min(agent.config.maxTokens, 2048), // Meta has lower limits on some versions
                    temperature: agent.config.temperature,
                    top_p: agent.config.topP
                };
            } else {
                // Fallback attempt
                payload = {
                    prompt: promptText,
                    maxTokens: agent.config.maxTokens
                };
            }

            const command = new InvokeModelCommand({
                modelId: agent.model,
                contentType: "application/json",
                accept: "application/json",
                body: JSON.stringify(payload)
            });

            const response = await client.send(command);
            const responseBody = JSON.parse(new TextDecoder().decode(response.body));
            
            // EXTRACT RESPONSE BASED ON MODEL FAMILY
            return responseBody.content?.[0]?.text || // Claude
                   responseBody.results?.[0]?.outputText || // Titan
                   responseBody.generation || // Llama
                   responseBody.outputs?.[0]?.text || // Mistral
                   "";
        }

        // Fallback or other providers
        return `Simulation: Response for ${agent.model} on ${agent.provider}. Bedrock integration is active.`;

    } catch (error: any) {
        console.error("Inference Error:", error);
        return `⚠️ Error [AWS Bedrock]: ${error.message || "Model failed to respond. Check AWS credentials."}`;
    }
}