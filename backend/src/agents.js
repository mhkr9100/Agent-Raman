/**
 * Agents Lambda Handlers
 */
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const AGENTS_TABLE = process.env.AGENTS_TABLE;

// Helper to extract userId from JWT token
const getUserId = (event) => {
  const claims = event.requestContext?.authorizer?.jwt?.claims;
  return claims?.sub || claims?.['cognito:username'];
};

// Helper for responses
const response = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
  body: JSON.stringify(body),
});

/**
 * GET /api/agents - Get all agents for the user
 */
exports.getAgents = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const result = await docClient.send(new QueryCommand({
      TableName: AGENTS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const agents = result.Items.map(item => ({
      id: item.agentId,
      userId: item.userId,
      name: item.name,
      role: item.role,
      icon: item.icon,
      model: item.model,
      provider: item.provider,
      config: item.config,
      createdAt: item.createdAt,
      jobDescription: item.jobDescription,
      profileImage: item.profileImage,
      isDeletable: item.isDeletable,
      apiKey: item.apiKey,
    }));

    return response(200, { agents });
  } catch (error) {
    console.error('Error getting agents:', error);
    return response(500, { error: 'Failed to get agents' });
  }
};

/**
 * POST /api/agents - Create a new agent
 */
exports.createAgent = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const body = JSON.parse(event.body || '{}');
    const agent = {
      userId,
      agentId: body.id,
      name: body.name,
      role: body.role,
      icon: body.icon,
      model: body.model,
      provider: body.provider,
      config: body.config,
      createdAt: body.createdAt || Date.now(),
      jobDescription: body.jobDescription,
      profileImage: body.profileImage,
      isDeletable: body.isDeletable !== false,
      apiKey: body.apiKey,
      updatedAt: Date.now(),
    };

    await docClient.send(new PutCommand({
      TableName: AGENTS_TABLE,
      Item: agent,
    }));

    return response(201, {
      agent: {
        id: agent.agentId,
        userId: agent.userId,
        name: agent.name,
        role: agent.role,
        icon: agent.icon,
        model: agent.model,
        provider: agent.provider,
        config: agent.config,
        createdAt: agent.createdAt,
        jobDescription: agent.jobDescription,
        profileImage: agent.profileImage,
        isDeletable: agent.isDeletable,
      }
    });
  } catch (error) {
    console.error('Error creating agent:', error);
    return response(500, { error: 'Failed to create agent' });
  }
};

/**
 * PUT /api/agents/{agentId} - Update an agent
 */
exports.updateAgent = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const agentId = event.pathParameters?.agentId;
    if (!agentId) {
      return response(400, { error: 'Agent ID required' });
    }

    const body = JSON.parse(event.body || '{}');

    // Build update expression dynamically
    const updateFields = ['name', 'role', 'icon', 'model', 'provider', 'config', 'jobDescription', 'profileImage'];
    const updateExpressions = [];
    const expressionAttributeNames = {};
    const expressionAttributeValues = { ':updatedAt': Date.now() };

    updateFields.forEach(field => {
      if (body[field] !== undefined) {
        updateExpressions.push(`#${field} = :${field}`);
        expressionAttributeNames[`#${field}`] = field;
        expressionAttributeValues[`:${field}`] = body[field];
      }
    });

    updateExpressions.push('updatedAt = :updatedAt');

    await docClient.send(new UpdateCommand({
      TableName: AGENTS_TABLE,
      Key: { userId, agentId },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
      ExpressionAttributeValues: expressionAttributeValues,
      ConditionExpression: 'attribute_exists(agentId)',
    }));

    return response(200, { agent: { id: agentId, ...body, updatedAt: Date.now() } });
  } catch (error) {
    console.error('Error updating agent:', error);
    if (error.name === 'ConditionalCheckFailedException') {
      return response(404, { error: 'Agent not found' });
    }
    return response(500, { error: 'Failed to update agent' });
  }
};

/**
 * DELETE /api/agents/{agentId} - Delete an agent
 */
exports.deleteAgent = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const agentId = event.pathParameters?.agentId;
    if (!agentId) {
      return response(400, { error: 'Agent ID required' });
    }

    await docClient.send(new DeleteCommand({
      TableName: AGENTS_TABLE,
      Key: { userId, agentId },
    }));

    return response(200, { success: true });
  } catch (error) {
    console.error('Error deleting agent:', error);
    return response(500, { error: 'Failed to delete agent' });
  }
};
