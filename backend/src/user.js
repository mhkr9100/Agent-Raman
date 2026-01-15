/**
 * User Management Lambda Handlers
 * Privacy info, data export, and account deletion (GDPR compliance)
 */
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, DeleteCommand, BatchWriteCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const AGENTS_TABLE = process.env.AGENTS_TABLE;
const GROUPS_TABLE = process.env.GROUPS_TABLE;
const CHATS_TABLE = process.env.CHATS_TABLE;
const MESSAGES_TABLE = process.env.MESSAGES_TABLE;

// Helper to extract userId from JWT token
const getUserId = (event) => {
  const claims = event.requestContext?.authorizer?.jwt?.claims;
  return claims?.sub || claims?.['cognito:username'];
};

// Helper for responses
const response = (statusCode, body, headers = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    ...headers,
  },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

/**
 * GET /api/user/privacy - Get privacy information about stored data
 */
exports.getPrivacy = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    // Count agents
    const agentsResult = await docClient.send(new QueryCommand({
      TableName: AGENTS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      Select: 'COUNT',
    }));

    // Count groups
    const groupsResult = await docClient.send(new QueryCommand({
      TableName: GROUPS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      Select: 'COUNT',
    }));

    // Count chats
    const chatsResult = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      Select: 'COUNT',
    }));

    // Get chat IDs to count messages
    const chatsForMessages = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      ProjectionExpression: 'chatId',
    }));

    let messageCount = 0;
    for (const chat of chatsForMessages.Items) {
      const messagesResult = await docClient.send(new QueryCommand({
        TableName: MESSAGES_TABLE,
        KeyConditionExpression: 'chatId = :chatId',
        ExpressionAttributeValues: { ':chatId': chat.chatId },
        Select: 'COUNT',
      }));
      messageCount += messagesResult.Count || 0;
    }

    return response(200, {
      userId,
      dataStored: {
        hasProfile: true,
        agentCount: agentsResult.Count || 0,
        groupCount: groupsResult.Count || 0,
        chatCount: chatsResult.Count || 0,
        messageCount,
      },
      dataCategories: [
        {
          category: 'Profile',
          description: 'Your user profile and preferences',
          retention: 'Until account deletion',
        },
        {
          category: 'Agents',
          description: 'AI agent configurations you have created',
          retention: 'Until explicitly deleted',
        },
        {
          category: 'Groups',
          description: 'Team/group configurations',
          retention: 'Until explicitly deleted',
        },
        {
          category: 'Conversations',
          description: 'Chat history with AI agents',
          retention: 'Until explicitly deleted',
        },
      ],
    });
  } catch (error) {
    console.error('Error getting privacy info:', error);
    return response(500, { error: 'Failed to get privacy info' });
  }
};

/**
 * GET /api/user/export - Export all user data (GDPR)
 */
exports.exportData = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    // Get all agents
    const agentsResult = await docClient.send(new QueryCommand({
      TableName: AGENTS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const agents = agentsResult.Items.map(item => ({
      id: item.agentId,
      name: item.name,
      role: item.role,
      icon: item.icon,
      model: item.model,
      provider: item.provider,
      config: item.config,
      createdAt: item.createdAt,
      jobDescription: item.jobDescription,
    }));

    // Get all groups
    const groupsResult = await docClient.send(new QueryCommand({
      TableName: GROUPS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const groups = groupsResult.Items.map(item => ({
      id: item.groupId,
      name: item.name,
      description: item.description,
      agents: item.agents,
      lastActivity: item.lastActivity,
      type: item.type,
    }));

    // Get all chats and messages
    const chatsResult = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const chats = {};
    for (const chat of chatsResult.Items) {
      const messagesResult = await docClient.send(new QueryCommand({
        TableName: MESSAGES_TABLE,
        IndexName: 'timestamp-index',
        KeyConditionExpression: 'chatId = :chatId',
        ExpressionAttributeValues: { ':chatId': chat.chatId },
        ScanIndexForward: true,
      }));

      chats[chat.chatId] = messagesResult.Items.map(item => ({
        id: item.messageId,
        role: item.role,
        content: item.content,
        timestamp: item.timestamp,
        agent: item.agent,
      }));
    }

    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      userId,
      data: {
        agents,
        groups,
        chats,
      },
    };

    return response(200, JSON.stringify(exportData, null, 2), {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="raman-ai-export-${Date.now()}.json"`,
    });
  } catch (error) {
    console.error('Error exporting data:', error);
    return response(500, { error: 'Failed to export data' });
  }
};

/**
 * DELETE /api/user - Delete all user data (GDPR right to erasure)
 */
exports.deleteUser = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const body = JSON.parse(event.body || '{}');
    if (!body.confirmDelete) {
      return response(400, { error: 'Must confirm deletion with confirmDelete: true' });
    }

    const deletionResults = {
      agents: 0,
      groups: 0,
      chats: 0,
      messages: 0,
    };

    // Delete all agents
    const agentsResult = await docClient.send(new QueryCommand({
      TableName: AGENTS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      ProjectionExpression: 'userId, agentId',
    }));

    for (const item of agentsResult.Items) {
      await docClient.send(new DeleteCommand({
        TableName: AGENTS_TABLE,
        Key: { userId: item.userId, agentId: item.agentId },
      }));
      deletionResults.agents++;
    }

    // Delete all groups
    const groupsResult = await docClient.send(new QueryCommand({
      TableName: GROUPS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      ProjectionExpression: 'userId, groupId',
    }));

    for (const item of groupsResult.Items) {
      await docClient.send(new DeleteCommand({
        TableName: GROUPS_TABLE,
        Key: { userId: item.userId, groupId: item.groupId },
      }));
      deletionResults.groups++;
    }

    // Delete all chats and messages
    const chatsResult = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
      ProjectionExpression: 'userId, chatId',
    }));

    for (const chat of chatsResult.Items) {
      // Delete messages for this chat
      const messagesResult = await docClient.send(new QueryCommand({
        TableName: MESSAGES_TABLE,
        KeyConditionExpression: 'chatId = :chatId',
        ExpressionAttributeValues: { ':chatId': chat.chatId },
        ProjectionExpression: 'chatId, messageId',
      }));

      // Delete messages in batches
      const messageBatches = [];
      for (let i = 0; i < messagesResult.Items.length; i += 25) {
        messageBatches.push(messagesResult.Items.slice(i, i + 25));
      }

      for (const batch of messageBatches) {
        if (batch.length > 0) {
          await docClient.send(new BatchWriteCommand({
            RequestItems: {
              [MESSAGES_TABLE]: batch.map(item => ({
                DeleteRequest: {
                  Key: { chatId: item.chatId, messageId: item.messageId },
                },
              })),
            },
          }));
          deletionResults.messages += batch.length;
        }
      }

      // Delete chat
      await docClient.send(new DeleteCommand({
        TableName: CHATS_TABLE,
        Key: { userId: chat.userId, chatId: chat.chatId },
      }));
      deletionResults.chats++;
    }

    return response(200, {
      success: true,
      message: 'All user data has been deleted',
      deleted: deletionResults,
    });
  } catch (error) {
    console.error('Error deleting user data:', error);
    return response(500, { error: 'Failed to delete user data' });
  }
};
