/**
 * Bedrock Model Invocation Lambda Handler
 * Supports: Anthropic Claude, Meta Llama, Mistral, Amazon Titan, Cohere
 */
const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });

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

  try {
    const body = JSON.parse(event.body || '{}');
    const { prompt, model, systemPrompt, maxTokens = 2048, temperature = 0.7 } = body;

    if (!prompt) {
      return response(400, { success: false, error: 'Prompt is required' });
    }

    if (!model) {
      return response(400, { success: false, error: 'Model ID is required' });
    }

    // Build request body based on model type
    const requestBody = buildRequestBody(model, prompt, systemPrompt, maxTokens, temperature);

    console.log(`Invoking model: ${model}`);

    const command = new InvokeModelCommand({
      modelId: model,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify(requestBody),
    });

    const result = await client.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(result.body));

    // Parse response based on model type
    const text = parseResponse(model, responseBody);

    return response(200, {
      success: true,
      response: text,
      model: model,
    });
  } catch (error) {
    console.error('Bedrock invocation error:', error);

    // Handle specific Bedrock errors
    if (error.name === 'AccessDeniedException') {
      return response(403, {
        success: false,
        error: 'Access denied. Ensure the model is enabled in your AWS account and region.',
      });
    }

    if (error.name === 'ValidationException') {
      return response(400, {
        success: false,
        error: `Validation error: ${error.message}`,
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

    return response(500, {
      success: false,
      error: error.message || 'Failed to invoke model',
    });
  }
};
