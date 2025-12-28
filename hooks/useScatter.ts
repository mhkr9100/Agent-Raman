// Change this import:
// import { someFunction } from '../services/geminiService';

// To this:
import { invokeBedrockModel, chat } from '../services/bedrockService';

// Then where you send messages, use:
const response = await invokeBedrockModel({
  prompt: userMessage,
  modelId: agent.modelId,  // The model ID from the agent config
  systemPrompt: agent.systemPrompt  // If your agents have system prompts
});

if (response.success) {
  // Handle successful response
  const aiMessage = response.response;
  // ... rest of your message handling
} else {
  // Handle error
  console.error('Model error:', response.error);
}