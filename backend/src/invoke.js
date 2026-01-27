/**
 * Bedrock Model Invocation Lambda Handler
 * Supports: Anthropic Claude, Meta Llama, Mistral, Amazon Titan, Cohere
 */
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

const REGION = process.env.AWS_REGION || 'us-east-1';
const client = new BedrockRuntimeClient({ region: REGION });

/**
 * Normalize model ID for Bedrock invocation
 * Some models need specific formatting for cross-region inference
 */
function normalizeModelId(modelId) {
  if (!modelId) return modelId;

  // If already has region prefix, use as-is
  if (modelId.startsWith('us.') || modelId.startsWith('eu.') || modelId.startsWith('ap.')) {
    return modelId;
  }

  // Amazon Titan models - use as-is (available in us-east-1 directly)
  if (modelId.includes('amazon.titan')) {
    return modelId;
  }

  // Cohere models - use as-is
  if (modelId.includes('cohere')) {
    return modelId;
  }

  // Stability models - use as-is
  if (modelId.includes('stability')) {
    return modelId;
  }

  // For Anthropic, Meta, Mistral - add us. prefix for cross-region inference
  if (modelId.includes('anthropic') || modelId.includes('meta') || modelId.includes('mistral')) {
    return `us.${modelId}`;
  }

  return modelId;
}

// Helper for responses
const response = (statusCode, body, headers = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    ...headers,
  },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

/**
 * Build the request body based on the model provider
 */
function buildRequestBody(modelId, prompt, systemPrompt, maxTokens, temperature) {
  // Anthropic Claude models
  if (modelId.includes('anthropic')) {
    const messages = [{ role: 'user', content: prompt }];
    const body = {
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: maxTokens,
      temperature: temperature,
      messages: messages,
    };
    if (systemPrompt) {
      body.system = systemPrompt;
    }
    return body;
  }

  // Meta Llama models
  if (modelId.includes('meta.llama')) {
    // Llama 3.x format
    let formattedPrompt = '';
    if (systemPrompt) {
      formattedPrompt = `<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\n${systemPrompt}<|eot_id|><|start_header_id|>user<|end_header_id|>\n\n${prompt}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n`;
    } else {
      formattedPrompt = `<|begin_of_text|><|start_header_id|>user<|end_header_id|>\n\n${prompt}<|eot_id|><|start_header_id|>assistant<|end_header_id|>\n\n`;
    }
    return {
      prompt: formattedPrompt,
      max_gen_len: maxTokens,
      temperature: temperature,
    };
  }

  // Mistral models
  if (modelId.includes('mistral')) {
    let formattedPrompt = prompt;
    if (systemPrompt) {
      formattedPrompt = `${systemPrompt}\n\n${prompt}`;
    }
    return {
      prompt: `<s>[INST] ${formattedPrompt} [/INST]`,
      max_tokens: maxTokens,
      temperature: temperature,
    };
  }

  // Amazon Titan models
  if (modelId.includes('amazon.titan')) {
    const textConfig = {
      maxTokenCount: maxTokens,
      temperature: temperature,
    };
    let inputText = prompt;
    if (systemPrompt) {
      inputText = `${systemPrompt}\n\nUser: ${prompt}\nAssistant:`;
    }
    return {
      inputText: inputText,
      textGenerationConfig: textConfig,
    };
  }

  // Cohere Command models
  if (modelId.includes('cohere')) {
    const body = {
      message: prompt,
      max_tokens: maxTokens,
      temperature: temperature,
    };
    if (systemPrompt) {
      body.preamble = systemPrompt;
    }
    return body;
  }

  // Default format (may not work for all models)
  return {
    prompt: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
    max_tokens: maxTokens,
    temperature: temperature,
  };
}

/**
 * Parse the response based on the model provider
 */
function parseResponse(modelId, responseBody) {
  // Anthropic Claude models
  if (modelId.includes('anthropic')) {
    if (responseBody.content && responseBody.content.length > 0) {
      return responseBody.content[0].text;
    }
    return responseBody.completion || '';
  }

  // Meta Llama models
  if (modelId.includes('meta.llama')) {
    return responseBody.generation || '';
  }

  // Mistral models
  if (modelId.includes('mistral')) {
    if (responseBody.outputs && responseBody.outputs.length > 0) {
      return responseBody.outputs[0].text;
    }
    return '';
  }

  // Amazon Titan models
  if (modelId.includes('amazon.titan')) {
    if (responseBody.results && responseBody.results.length > 0) {
      return responseBody.results[0].outputText;
    }
    return '';
  }

  // Cohere Command models
  if (modelId.includes('cohere')) {
    return responseBody.text || '';
  }

  // Fallback
  return responseBody.completion || responseBody.generation || responseBody.text || '';
}

/**
 * POST /api/invoke - Invoke a Bedrock model
 */
exports.invoke = async (event) => {
  // Handle CORS preflight
  if (event.requestContext?.http?.method === 'OPTIONS') {
    return response(200, '');
  }

  let requestedModel = null;

  try {
    const body = JSON.parse(event.body || '{}');
    const { prompt, model, systemPrompt, maxTokens = 2048, temperature = 0.7 } = body;
    requestedModel = model;

    if (!prompt) {
      return response(400, { success: false, error: 'Prompt is required' });
    }

    if (!model) {
      return response(400, { success: false, error: 'Model ID is required' });
    }

    // Normalize the model ID for Bedrock
    const normalizedModelId = normalizeModelId(model);

    // Build request body based on model type
    const requestBody = buildRequestBody(normalizedModelId, prompt, systemPrompt, maxTokens, temperature);

    console.log(`Invoking model: ${normalizedModelId} (original: ${model}, region: ${REGION})`);

    const command = new InvokeModelCommand({
      modelId: normalizedModelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(requestBody),
    });

    const result = await client.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(result.body));

    // Parse response based on model type
    const text = parseResponse(normalizedModelId, responseBody);

    return response(200, {
      success: true,
      response: text,
      model: normalizedModelId,
    });
  } catch (error) {
    console.error('Bedrock invocation error:', {
      name: error.name,
      message: error.message,
      model: requestedModel,
      normalizedModel: normalizeModelId(requestedModel),
      region: REGION
    });

    // Handle specific Bedrock errors
    if (error.name === 'AccessDeniedException') {
      return response(403, {
        success: false,
        error: `Access denied for model "${requestedModel}". Go to AWS Bedrock console → Model access → Request access to this model.`,
      });
    }

    if (error.name === 'ValidationException') {
      // Check if it's a model identifier issue
      const isModelError = error.message?.includes('model identifier');
      return response(400, {
        success: false,
        error: isModelError
          ? `Invalid model: "${requestedModel}". Ensure the model ID is correct and available in ${REGION}. Check AWS Bedrock console for available models.`
          : `Validation error: ${error.message}`,
      });
    }

    if (error.name === 'ThrottlingException') {
      return response(429, {
        success: false,
        error: 'Rate limit exceeded. Please try again later.',
      });
    }

    if (error.name === 'ModelNotReadyException') {
      return response(503, {
        success: false,
        error: 'Model is not ready. Please try again in a moment.',
      });
    }

    if (error.name === 'ResourceNotFoundException') {
      return response(404, {
        success: false,
        error: `Model "${requestedModel}" not found in ${REGION}. Check if the model is available in your region.`,
      });
    }

    return response(500, {
      success: false,
      error: error.message || 'Failed to invoke model',
    });
  }
};
