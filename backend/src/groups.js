/**
 * Groups Lambda Handlers
 */
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand, UpdateCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const GROUPS_TABLE = process.env.GROUPS_TABLE;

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
 * GET /api/groups - Get all groups for the user
 */
exports.getGroups = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const result = await docClient.send(new QueryCommand({
      TableName: GROUPS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const groups = result.Items.map(item => ({
      id: item.groupId,
      userId: item.userId,
      name: item.name,
      description: item.description,
      agents: item.agents || [],
      lastActivity: item.lastActivity,
      type: item.type || 'project',
    }));

    return response(200, { groups });
  } catch (error) {
    console.error('Error getting groups:', error);
    return response(500, { error: 'Failed to get groups' });
  }
};

/**
 * POST /api/groups - Create a new group
 */
exports.createGroup = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const body = JSON.parse(event.body || '{}');
    const group = {
      userId,
      groupId: body.id,
      name: body.name,
      description: body.description,
      agents: body.agents || [],
      lastActivity: body.lastActivity || Date.now(),
      type: body.type || 'project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await docClient.send(new PutCommand({
      TableName: GROUPS_TABLE,
      Item: group,
    }));

    return response(201, {
      group: {
        id: group.groupId,
        userId: group.userId,
        name: group.name,
        description: group.description,
        agents: group.agents,
        lastActivity: group.lastActivity,
        type: group.type,
      }
    });
  } catch (error) {
    console.error('Error creating group:', error);
    return response(500, { error: 'Failed to create group' });
  }
};

/**
 * PUT /api/groups/{groupId} - Update a group
 */
exports.updateGroup = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const groupId = event.pathParameters?.groupId;
    if (!groupId) {
      return response(400, { error: 'Group ID required' });
    }

    const body = JSON.parse(event.body || '{}');

    // Build update expression dynamically
    const updateFields = ['name', 'description', 'agents', 'lastActivity', 'type'];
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
      TableName: GROUPS_TABLE,
      Key: { userId, groupId },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined,
      ExpressionAttributeValues: expressionAttributeValues,
      ConditionExpression: 'attribute_exists(groupId)',
    }));

    return response(200, { group: { id: groupId, ...body, updatedAt: Date.now() } });
  } catch (error) {
    console.error('Error updating group:', error);
    if (error.name === 'ConditionalCheckFailedException') {
      return response(404, { error: 'Group not found' });
    }
    return response(500, { error: 'Failed to update group' });
  }
};

/**
 * DELETE /api/groups/{groupId} - Delete a group
 */
exports.deleteGroup = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const groupId = event.pathParameters?.groupId;
    if (!groupId) {
      return response(400, { error: 'Group ID required' });
    }

    await docClient.send(new DeleteCommand({
      TableName: GROUPS_TABLE,
      Key: { userId, groupId },
    }));

    return response(200, { success: true });
  } catch (error) {
    console.error('Error deleting group:', error);
    return response(500, { error: 'Failed to delete group' });
  }
};
