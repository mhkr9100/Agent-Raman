/**
 * Chats & Messages Lambda Handlers
 */
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand, DeleteCommand, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const CHATS_TABLE = process.env.CHATS_TABLE;
const MESSAGES_TABLE = process.env.MESSAGES_TABLE;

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
 * GET /api/chats - Get all chats for the user
 */
exports.getChats = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const result = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: { ':userId': userId },
    }));

    const chats = result.Items.map(item => ({
      chatId: item.chatId,
      updatedAt: item.updatedAt,
      lastMessage: item.lastMessage,
    }));

    return response(200, { chats });
  } catch (error) {
    console.error('Error getting chats:', error);
    return response(500, { error: 'Failed to get chats' });
  }
};

/**
 * GET /api/chats/{chatId}/messages - Get messages for a chat
 */
exports.getMessages = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const chatId = event.pathParameters?.chatId;
    if (!chatId) {
      return response(400, { error: 'Chat ID required' });
    }

    // Verify chat belongs to user
    const chatResult = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId AND chatId = :chatId',
      ExpressionAttributeValues: { ':userId': userId, ':chatId': chatId },
    }));

    if (chatResult.Items.length === 0) {
      return response(404, { error: 'Chat not found' });
    }

    // Get messages using the timestamp index for ordering
    const result = await docClient.send(new QueryCommand({
      TableName: MESSAGES_TABLE,
      IndexName: 'timestamp-index',
      KeyConditionExpression: 'chatId = :chatId',
      ExpressionAttributeValues: { ':chatId': chatId },
      ScanIndexForward: true, // oldest first
    }));

    const messages = result.Items.map(item => ({
      id: item.messageId,
      agent: item.agent,
      role: item.role,
      content: item.content,
      timestamp: item.timestamp,
      type: item.type,
      stats: item.stats,
    }));

    return response(200, { messages });
  } catch (error) {
    console.error('Error getting messages:', error);
    return response(500, { error: 'Failed to get messages' });
  }
};

/**
 * POST /api/chats/{chatId}/messages - Send a message
 */
exports.sendMessage = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const chatId = event.pathParameters?.chatId;
    if (!chatId) {
      return response(400, { error: 'Chat ID required' });
    }

    const body = JSON.parse(event.body || '{}');
    const messageId = uuidv4();
    const timestamp = Date.now();

    // Create or update chat entry
    await docClient.send(new PutCommand({
      TableName: CHATS_TABLE,
      Item: {
        userId,
        chatId,
        updatedAt: timestamp,
        lastMessage: typeof body.content === 'string'
          ? body.content.substring(0, 100)
          : body.content?.text?.substring(0, 100) || '',
      },
    }));

    // Create message
    const message = {
      chatId,
      messageId,
      timestamp,
      role: body.role,
      content: body.content,
      agent: body.agent,
      type: body.type,
      stats: body.stats,
    };

    await docClient.send(new PutCommand({
      TableName: MESSAGES_TABLE,
      Item: message,
    }));

    return response(201, {
      message: {
        id: messageId,
        ...message,
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return response(500, { error: 'Failed to send message' });
  }
};

/**
 * DELETE /api/chats/{chatId} - Delete a chat and all its messages
 */
exports.deleteChat = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const chatId = event.pathParameters?.chatId;
    if (!chatId) {
      return response(400, { error: 'Chat ID required' });
    }

    // Delete chat entry
    await docClient.send(new DeleteCommand({
      TableName: CHATS_TABLE,
      Key: { userId, chatId },
    }));

    // Get all messages for the chat
    const messagesResult = await docClient.send(new QueryCommand({
      TableName: MESSAGES_TABLE,
      KeyConditionExpression: 'chatId = :chatId',
      ExpressionAttributeValues: { ':chatId': chatId },
      ProjectionExpression: 'chatId, messageId',
    }));

    // Delete messages in batches of 25
    if (messagesResult.Items.length > 0) {
      const batches = [];
      for (let i = 0; i < messagesResult.Items.length; i += 25) {
        const batch = messagesResult.Items.slice(i, i + 25);
        batches.push(batch);
      }

      for (const batch of batches) {
        await docClient.send(new BatchWriteCommand({
          RequestItems: {
            [MESSAGES_TABLE]: batch.map(item => ({
              DeleteRequest: {
                Key: { chatId: item.chatId, messageId: item.messageId },
              },
            })),
          },
        }));
      }
    }

    return response(200, { success: true });
  } catch (error) {
    console.error('Error deleting chat:', error);
    return response(500, { error: 'Failed to delete chat' });
  }
};
