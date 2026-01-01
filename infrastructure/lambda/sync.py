"""
Raman AI - Sync Lambda Function
Handles bidirectional sync between client IndexedDB and cloud DynamoDB
"""

import json
import os
from datetime import datetime
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb')
agents_table = dynamodb.Table(os.environ.get('AGENTS_TABLE', 'raman-agents-prod'))
chats_table = dynamodb.Table(os.environ.get('CHATS_TABLE', 'raman-chats-prod'))
messages_table = dynamodb.Table(os.environ.get('MESSAGES_TABLE', 'raman-messages-prod'))

# JSON encoder for DynamoDB Decimal types
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super(DecimalEncoder, self).default(obj)

def create_response(status_code, body):
    """Create standardized API response"""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
        },
        'body': json.dumps(body, cls=DecimalEncoder)
    }

def get_user_id(event):
    """Extract user ID from Cognito JWT claims"""
    try:
        claims = event.get('requestContext', {}).get('authorizer', {}).get('claims', {})
        return claims.get('sub') or claims.get('cognito:username')
    except Exception:
        return None

def convert_to_decimal(obj):
    """Convert floats to Decimal for DynamoDB"""
    if isinstance(obj, float):
        return Decimal(str(obj))
    elif isinstance(obj, dict):
        return {k: convert_to_decimal(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_decimal(v) for v in obj]
    return obj

def sync_data(event, context):
    """
    POST /api/sync
    Sync local data with cloud storage

    Request body:
    {
        "lastSyncTimestamp": 1234567890,
        "agents": [...],
        "chats": {...},
        "deletedAgents": [...],
        "deletedChats": [...]
    }

    Response:
    {
        "agents": [...],  // Cloud agents newer than lastSyncTimestamp
        "chats": {...},   // Cloud chats newer than lastSyncTimestamp
        "syncTimestamp": 1234567890
    }
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        body = json.loads(event.get('body', '{}'))
        last_sync = body.get('lastSyncTimestamp', 0)
        current_timestamp = int(datetime.utcnow().timestamp() * 1000)

        # Track sync results
        sync_results = {
            'agentsUploaded': 0,
            'agentsDownloaded': 0,
            'chatsUploaded': 0,
            'messagesUploaded': 0,
            'conflicts': []
        }

        # ==========================================
        # 1. Upload local agents to cloud
        # ==========================================
        local_agents = body.get('agents', [])
        for agent in local_agents:
            agent_id = agent.get('id') or agent.get('agentId')
            if not agent_id:
                continue

            # Check if cloud version exists
            cloud_agent = agents_table.get_item(
                Key={'userId': user_id, 'agentId': agent_id}
            ).get('Item')

            local_updated = agent.get('updatedAt', 0)
            cloud_updated = cloud_agent.get('updatedAt', 0) if cloud_agent else 0

            # Conflict resolution: Last write wins
            if local_updated > cloud_updated:
                # Local is newer, upload to cloud
                agent_item = convert_to_decimal({
                    'userId': user_id,
                    'agentId': agent_id,
                    'name': agent.get('name', 'Unnamed Agent')[:100],
                    'model': agent.get('model', ''),
                    'provider': agent.get('provider', 'anthropic'),
                    'role': agent.get('role', 'Agent'),
                    'config': agent.get('config', {}),
                    'createdAt': agent.get('createdAt', current_timestamp),
                    'updatedAt': current_timestamp
                })
                agents_table.put_item(Item=agent_item)
                sync_results['agentsUploaded'] += 1
            elif cloud_updated > local_updated:
                # Cloud is newer, will be sent back to client
                sync_results['conflicts'].append({
                    'type': 'agent',
                    'id': agent_id,
                    'resolution': 'cloud_wins'
                })

        # ==========================================
        # 2. Upload local chats and messages
        # ==========================================
        local_chats = body.get('chats', {})
        for chat_id, messages in local_chats.items():
            if not messages:
                continue

            # Ensure chat exists
            chats_table.update_item(
                Key={'userId': user_id, 'chatId': chat_id},
                UpdateExpression='SET updatedAt = if_not_exists(updatedAt, :ts), createdAt = if_not_exists(createdAt, :ts)',
                ExpressionAttributeValues={':ts': current_timestamp}
            )

            # Upload messages
            with messages_table.batch_writer() as batch:
                for msg in messages:
                    msg_timestamp = msg.get('timestamp', current_timestamp)
                    message_item = convert_to_decimal({
                        'chatId': chat_id,
                        'timestamp': msg_timestamp,
                        'messageId': msg.get('id', msg.get('messageId', '')),
                        'role': msg.get('role', 'user'),
                        'content': msg.get('content', '')[:10000],
                        'type': msg.get('type', 'text')
                    })

                    if msg.get('agent'):
                        message_item['agentId'] = msg['agent'].get('id')
                        message_item['agentName'] = msg['agent'].get('name')

                    batch.put_item(Item=message_item)
                    sync_results['messagesUploaded'] += 1

            # Update chat metadata
            if messages:
                last_msg = max(messages, key=lambda m: m.get('timestamp', 0))
                chats_table.update_item(
                    Key={'userId': user_id, 'chatId': chat_id},
                    UpdateExpression='SET updatedAt = :ts, lastMessage = :lm, messageCount = :mc',
                    ExpressionAttributeValues={
                        ':ts': current_timestamp,
                        ':lm': str(last_msg.get('content', ''))[:100],
                        ':mc': len(messages)
                    }
                )
                sync_results['chatsUploaded'] += 1

        # ==========================================
        # 3. Handle deletions
        # ==========================================
        deleted_agents = body.get('deletedAgents', [])
        for agent_id in deleted_agents:
            try:
                agents_table.delete_item(
                    Key={'userId': user_id, 'agentId': agent_id}
                )
            except Exception:
                pass  # Ignore if already deleted

        deleted_chats = body.get('deletedChats', [])
        for chat_id in deleted_chats:
            try:
                # Delete messages first
                messages_response = messages_table.query(
                    KeyConditionExpression=Key('chatId').eq(chat_id),
                    ProjectionExpression='chatId, #ts',
                    ExpressionAttributeNames={'#ts': 'timestamp'}
                )
                with messages_table.batch_writer() as batch:
                    for msg in messages_response.get('Items', []):
                        batch.delete_item(Key={
                            'chatId': msg['chatId'],
                            'timestamp': msg['timestamp']
                        })
                # Delete chat
                chats_table.delete_item(
                    Key={'userId': user_id, 'chatId': chat_id}
                )
            except Exception:
                pass

        # ==========================================
        # 4. Fetch cloud data newer than last sync
        # ==========================================

        # Get agents updated since last sync
        agents_response = agents_table.query(
            KeyConditionExpression=Key('userId').eq(user_id)
        )
        cloud_agents = [
            agent for agent in agents_response.get('Items', [])
            if agent.get('updatedAt', 0) > last_sync
        ]
        sync_results['agentsDownloaded'] = len(cloud_agents)

        # Get chats updated since last sync
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id)
        )
        cloud_chats = {}
        for chat in chats_response.get('Items', []):
            if chat.get('updatedAt', 0) > last_sync:
                chat_id = chat['chatId']
                # Fetch messages for this chat
                messages_response = messages_table.query(
                    KeyConditionExpression=Key('chatId').eq(chat_id)
                )
                cloud_chats[chat_id] = messages_response.get('Items', [])

        return create_response(200, {
            'success': True,
            'agents': cloud_agents,
            'chats': cloud_chats,
            'syncTimestamp': current_timestamp,
            'stats': sync_results
        })

    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Sync error: {str(e)}")
        return create_response(500, {'error': f'Sync failed: {str(e)}'})
