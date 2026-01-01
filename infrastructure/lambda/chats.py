"""
Raman AI - Chats Lambda Functions
Handles chat and message operations
"""

import json
import os
import uuid
from datetime import datetime
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb')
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

def get_chats(event, context):
    """
    GET /api/chats
    Fetch all chats for the authenticated user, sorted by last update
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        # Get query parameters for pagination
        params = event.get('queryStringParameters') or {}
        limit = min(int(params.get('limit', 50)), 100)  # Max 100 items
        last_key = params.get('lastKey')

        # Query chats sorted by updatedAt (using GSI)
        query_params = {
            'IndexName': 'UpdatedAtIndex',
            'KeyConditionExpression': Key('userId').eq(user_id),
            'ScanIndexForward': False,  # Descending order (newest first)
            'Limit': limit
        }

        if last_key:
            query_params['ExclusiveStartKey'] = json.loads(last_key)

        response = chats_table.query(**query_params)

        chats = response.get('Items', [])
        last_evaluated_key = response.get('LastEvaluatedKey')

        return create_response(200, {
            'success': True,
            'chats': chats,
            'count': len(chats),
            'lastKey': json.dumps(last_evaluated_key) if last_evaluated_key else None
        })

    except Exception as e:
        print(f"Error fetching chats: {str(e)}")
        return create_response(500, {'error': 'Failed to fetch chats'})

def get_messages(event, context):
    """
    GET /api/chats/{chatId}/messages
    Fetch messages for a specific chat (paginated)
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        chat_id = event.get('pathParameters', {}).get('chatId')
        if not chat_id:
            return create_response(400, {'error': 'Chat ID is required'})

        # Verify chat belongs to user
        chat_response = chats_table.get_item(
            Key={'userId': user_id, 'chatId': chat_id}
        )
        if 'Item' not in chat_response:
            return create_response(404, {'error': 'Chat not found'})

        # Get query parameters for pagination
        params = event.get('queryStringParameters') or {}
        limit = min(int(params.get('limit', 50)), 100)
        before_timestamp = params.get('before')  # For pagination

        # Query messages
        query_params = {
            'KeyConditionExpression': Key('chatId').eq(chat_id),
            'ScanIndexForward': False,  # Newest first
            'Limit': limit
        }

        if before_timestamp:
            query_params['KeyConditionExpression'] &= Key('timestamp').lt(int(before_timestamp))

        response = messages_table.query(**query_params)

        messages = response.get('Items', [])
        # Reverse to get chronological order
        messages.reverse()

        return create_response(200, {
            'success': True,
            'messages': messages,
            'count': len(messages),
            'hasMore': 'LastEvaluatedKey' in response
        })

    except Exception as e:
        print(f"Error fetching messages: {str(e)}")
        return create_response(500, {'error': 'Failed to fetch messages'})

def send_message(event, context):
    """
    POST /api/chats/{chatId}/messages
    Send a message to a chat (saves both user and AI messages)
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        chat_id = event.get('pathParameters', {}).get('chatId')
        body = json.loads(event.get('body', '{}'))

        # Validate required fields
        if not body.get('content'):
            return create_response(400, {'error': 'Message content is required'})
        if not body.get('role'):
            return create_response(400, {'error': 'Message role is required'})

        timestamp = int(datetime.utcnow().timestamp() * 1000)

        # Check if chat exists, create if not
        chat_response = chats_table.get_item(
            Key={'userId': user_id, 'chatId': chat_id}
        )

        if 'Item' not in chat_response:
            # Create new chat
            new_chat = {
                'userId': user_id,
                'chatId': chat_id,
                'agentId': body.get('agentId'),
                'type': body.get('type', 'agent'),  # 'agent' or 'group'
                'createdAt': timestamp,
                'updatedAt': timestamp,
                'messageCount': 0
            }
            chats_table.put_item(Item=new_chat)

        # Create message
        message = {
            'chatId': chat_id,
            'timestamp': timestamp,
            'messageId': str(uuid.uuid4()),
            'role': body['role'],  # 'user' or 'assistant'
            'content': body['content'][:10000],  # Limit content length
            'type': body.get('type', 'text'),
        }

        # Add optional fields
        if body.get('agentId'):
            message['agentId'] = body['agentId']
        if body.get('agentName'):
            message['agentName'] = body['agentName']

        # Save message
        messages_table.put_item(Item=message)

        # Update chat's lastMessage and updatedAt
        chats_table.update_item(
            Key={'userId': user_id, 'chatId': chat_id},
            UpdateExpression='SET updatedAt = :ts, lastMessage = :lm, messageCount = if_not_exists(messageCount, :zero) + :inc',
            ExpressionAttributeValues={
                ':ts': timestamp,
                ':lm': body['content'][:100],  # Preview
                ':zero': 0,
                ':inc': 1
            }
        )

        return create_response(201, {
            'success': True,
            'message': message
        })

    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Error sending message: {str(e)}")
        return create_response(500, {'error': 'Failed to send message'})

def delete_chat(event, context):
    """
    DELETE /api/chats/{chatId}
    Delete a chat and all its messages
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        chat_id = event.get('pathParameters', {}).get('chatId')
        if not chat_id:
            return create_response(400, {'error': 'Chat ID is required'})

        # Delete all messages for this chat
        messages_response = messages_table.query(
            KeyConditionExpression=Key('chatId').eq(chat_id),
            ProjectionExpression='chatId, #ts',
            ExpressionAttributeNames={'#ts': 'timestamp'}
        )

        with messages_table.batch_writer() as batch:
            for message in messages_response.get('Items', []):
                batch.delete_item(Key={
                    'chatId': message['chatId'],
                    'timestamp': message['timestamp']
                })

        # Delete the chat
        chats_table.delete_item(
            Key={'userId': user_id, 'chatId': chat_id}
        )

        return create_response(200, {
            'success': True,
            'message': 'Chat deleted successfully'
        })

    except Exception as e:
        print(f"Error deleting chat: {str(e)}")
        return create_response(500, {'error': 'Failed to delete chat'})
