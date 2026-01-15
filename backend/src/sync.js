/**
 * Sync Lambda Handler
 * Handles bidirectional sync between client and cloud
 */
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, QueryCommand, PutCommand, DeleteCommand, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');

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
const response = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
  body: JSON.stringify(body),
});

/**
 * POST /api/sync - Bidirectional sync
 *
 * Request body:
 * {
 *   lastSyncTimestamp: number,
 *   agents: Agent[],           // New/updated agents since last sync
 *   groups: Group[],           // New/updated groups since last sync
 *   chats: Record<chatId, Message[]>,  // New messages since last sync
 *   deletedAgents: string[],   // IDs of deleted agents
 *   deletedGroups: string[],   // IDs of deleted groups
 *   deletedChats: string[],    // IDs of deleted chats
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   agents: Agent[],           // Agents from cloud updated since lastSyncTimestamp
 *   groups: Group[],           // Groups from cloud updated since lastSyncTimestamp
 *   chats: Record<chatId, Message[]>,  // Messages from cloud since lastSyncTimestamp
 *   syncTimestamp: number,     // New sync timestamp to store
 *   stats: { ... }
 * }
 */
exports.sync = async (event) => {
  try {
    const userId = getUserId(event);
    if (!userId) {
      return response(401, { error: 'Unauthorized' });
    }

    const body = JSON.parse(event.body || '{}');
    const {
      lastSyncTimestamp = 0,
      agents: clientAgents = [],
      groups: clientGroups = [],
      chats: clientChats = {},
      deletedAgents = [],
      deletedGroups = [],
      deletedChats = [],
    } = body;

    const syncTimestamp = Date.now();
    const stats = {
      agentsUploaded: 0,
      agentsDownloaded: 0,
      groupsUploaded: 0,
      groupsDownloaded: 0,
      chatsUploaded: 0,
      messagesUploaded: 0,
      conflicts: [],
    };

    // ============================================
    // Process deletions from client
    // ============================================

    // Delete agents
    for (const agentId of deletedAgents) {
      try {
        await docClient.send(new DeleteCommand({
          TableName: AGENTS_TABLE,
          Key: { userId, agentId },
        }));
      } catch (err) {
        console.warn(`Failed to delete agent ${agentId}:`, err);
      }
    }

    // Delete groups
    for (const groupId of deletedGroups) {
      try {
        await docClient.send(new DeleteCommand({
          TableName: GROUPS_TABLE,
          Key: { userId, groupId },
        }));
      } catch (err) {
        console.warn(`Failed to delete group ${groupId}:`, err);
      }
    }

    // Delete chats and their messages
    for (const chatId of deletedChats) {
      try {
        await docClient.send(new DeleteCommand({
          TableName: CHATS_TABLE,
          Key: { userId, chatId },
        }));
        // Note: Messages cleanup should be handled by a separate process or TTL
      } catch (err) {
        console.warn(`Failed to delete chat ${chatId}:`, err);
      }
    }

    // ============================================
    // Upload client agents to cloud
    // ============================================

    for (const agent of clientAgents) {
      try {
        // Check if cloud version exists and is newer
        const existing = await docClient.send(new QueryCommand({
          TableName: AGENTS_TABLE,
          KeyConditionExpression: 'userId = :userId AND agentId = :agentId',
          ExpressionAttributeValues: { ':userId': userId, ':agentId': agent.id },
        }));

        const cloudAgent = existing.Items?.[0];
        const clientTimestamp = agent.createdAt || 0;
        const cloudTimestamp = cloudAgent?.updatedAt || 0;

        if (!cloudAgent || clientTimestamp >= cloudTimestamp) {
          // Client version is newer or no cloud version exists
          await docClient.send(new PutCommand({
            TableName: AGENTS_TABLE,
            Item: {
              userId,
              agentId: agent.id,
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
              updatedAt: syncTimestamp,
            },
          }));
          stats.agentsUploaded++;
        } else {
          stats.conflicts.push({
            type: 'agent',
            id: agent.id,
            resolution: 'cloud_wins',
          });
        }
      } catch (err) {
        console.error(`Failed to sync agent ${agent.id}:`, err);
      }
    }

    // ============================================
    // Upload client groups to cloud
    // ============================================

    for (const group of clientGroups) {
      try {
        const existing = await docClient.send(new QueryCommand({
          TableName: GROUPS_TABLE,
          KeyConditionExpression: 'userId = :userId AND groupId = :groupId',
          ExpressionAttributeValues: { ':userId': userId, ':groupId': group.id },
        }));

        const cloudGroup = existing.Items?.[0];
        const clientTimestamp = group.lastActivity || 0;
        const cloudTimestamp = cloudGroup?.updatedAt || 0;

        if (!cloudGroup || clientTimestamp >= cloudTimestamp) {
          await docClient.send(new PutCommand({
            TableName: GROUPS_TABLE,
            Item: {
              userId,
              groupId: group.id,
              name: group.name,
              description: group.description,
              agents: group.agents,
              lastActivity: group.lastActivity,
              type: group.type,
              updatedAt: syncTimestamp,
            },
          }));
          stats.groupsUploaded++;
        } else {
          stats.conflicts.push({
            type: 'group',
            id: group.id,
            resolution: 'cloud_wins',
          });
        }
      } catch (err) {
        console.error(`Failed to sync group ${group.id}:`, err);
      }
    }

    // ============================================
    // Upload client messages to cloud
    // ============================================

    for (const [chatId, messages] of Object.entries(clientChats)) {
      try {
        // Update chat metadata
        const latestMessage = messages[messages.length - 1];
        await docClient.send(new PutCommand({
          TableName: CHATS_TABLE,
          Item: {
            userId,
            chatId,
            updatedAt: syncTimestamp,
            lastMessage: typeof latestMessage?.content === 'string'
              ? latestMessage.content.substring(0, 100)
              : latestMessage?.content?.text?.substring(0, 100) || '',
          },
        }));
        stats.chatsUploaded++;

        // Upload messages in batches
        for (const message of messages) {
          await docClient.send(new PutCommand({
            TableName: MESSAGES_TABLE,
            Item: {
              chatId,
              messageId: message.id,
              timestamp: message.timestamp,
              role: message.role,
              content: message.content,
              agent: message.agent,
              type: message.type,
              stats: message.stats,
            },
          }));
          stats.messagesUploaded++;
        }
      } catch (err) {
        console.error(`Failed to sync chat ${chatId}:`, err);
      }
    }

    // ============================================
    // Fetch cloud data updated since lastSyncTimestamp
    // ============================================

    // Get agents updated since last sync
    const cloudAgentsResult = await docClient.send(new QueryCommand({
      TableName: AGENTS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'updatedAt > :lastSync',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':lastSync': lastSyncTimestamp,
      },
    }));

    const cloudAgents = cloudAgentsResult.Items.map(item => ({
      id: item.agentId,
      userId: item.userId,
      name: item.name,
      role: item.role,
      icon: item.icon,
      model: item.model,
      provider: item.provider,
      config: item.config,
      createdAt: item.createdAt || item.updatedAt,
      jobDescription: item.jobDescription,
      profileImage: item.profileImage,
      isDeletable: item.isDeletable,
    }));
    stats.agentsDownloaded = cloudAgents.length;

    // Get groups updated since last sync
    const cloudGroupsResult = await docClient.send(new QueryCommand({
      TableName: GROUPS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'updatedAt > :lastSync',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':lastSync': lastSyncTimestamp,
      },
    }));

    const cloudGroups = cloudGroupsResult.Items.map(item => ({
      id: item.groupId,
      userId: item.userId,
      name: item.name,
      description: item.description,
      agents: item.agents,
      lastActivity: item.lastActivity || item.updatedAt,
      type: item.type,
    }));
    stats.groupsDownloaded = cloudGroups.length;

    // Get chats updated since last sync
    const cloudChatsResult = await docClient.send(new QueryCommand({
      TableName: CHATS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'updatedAt > :lastSync',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':lastSync': lastSyncTimestamp,
      },
    }));

    // Get messages for each updated chat
    const cloudChats = {};
    for (const chat of cloudChatsResult.Items) {
      const messagesResult = await docClient.send(new QueryCommand({
        TableName: MESSAGES_TABLE,
        IndexName: 'timestamp-index',
        KeyConditionExpression: 'chatId = :chatId',
        FilterExpression: '#ts > :lastSync',
        ExpressionAttributeNames: { '#ts': 'timestamp' },
        ExpressionAttributeValues: {
          ':chatId': chat.chatId,
          ':lastSync': lastSyncTimestamp,
        },
        ScanIndexForward: true,
      }));

      if (messagesResult.Items.length > 0) {
        cloudChats[chat.chatId] = messagesResult.Items.map(item => ({
          id: item.messageId,
          agent: item.agent,
          role: item.role,
          content: item.content,
          timestamp: item.timestamp,
          type: item.type,
          stats: item.stats,
        }));
      }
    }

    return response(200, {
      success: true,
      agents: cloudAgents,
      groups: cloudGroups,
      chats: cloudChats,
      syncTimestamp,
      stats,
    });
  } catch (error) {
    console.error('Sync error:', error);
    return response(500, { error: 'Sync failed', details: error.message });
  }
};
