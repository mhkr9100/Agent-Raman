"""
Raman AI - GDPR Compliance Lambda Functions
Handles data export and account deletion for user privacy
"""

import json
import os
from datetime import datetime
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb')
users_table = dynamodb.Table(os.environ.get('USERS_TABLE', 'raman-users-prod'))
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

def export_user_data(event, context):
    """
    GET /api/user/export
    Export all user data (GDPR Article 20 - Right to data portability)

    Returns a JSON file containing all user data:
    - User profile
    - All agents
    - All chats and messages
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        export_data = {
            'exportedAt': datetime.utcnow().isoformat(),
            'userId': user_id,
            'profile': None,
            'agents': [],
            'chats': []
        }

        # Get user profile
        user_response = users_table.get_item(
            Key={'userId': user_id}
        )
        if 'Item' in user_response:
            export_data['profile'] = user_response['Item']

        # Get all agents
        agents_response = agents_table.query(
            KeyConditionExpression=Key('userId').eq(user_id)
        )
        export_data['agents'] = agents_response.get('Items', [])

        # Handle pagination for agents
        while 'LastEvaluatedKey' in agents_response:
            agents_response = agents_table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                ExclusiveStartKey=agents_response['LastEvaluatedKey']
            )
            export_data['agents'].extend(agents_response.get('Items', []))

        # Get all chats with messages
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id)
        )
        chats = chats_response.get('Items', [])

        # Handle pagination for chats
        while 'LastEvaluatedKey' in chats_response:
            chats_response = chats_table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                ExclusiveStartKey=chats_response['LastEvaluatedKey']
            )
            chats.extend(chats_response.get('Items', []))

        # Get messages for each chat
        for chat in chats:
            chat_id = chat['chatId']
            messages = []

            messages_response = messages_table.query(
                KeyConditionExpression=Key('chatId').eq(chat_id)
            )
            messages.extend(messages_response.get('Items', []))

            # Handle pagination for messages
            while 'LastEvaluatedKey' in messages_response:
                messages_response = messages_table.query(
                    KeyConditionExpression=Key('chatId').eq(chat_id),
                    ExclusiveStartKey=messages_response['LastEvaluatedKey']
                )
                messages.extend(messages_response.get('Items', []))

            export_data['chats'].append({
                **chat,
                'messages': messages
            })

        # Return response with Content-Disposition for download
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Content-Disposition': f'attachment; filename="raman-ai-data-export-{user_id[:8]}.json"',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type,Authorization',
                'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
            },
            'body': json.dumps(export_data, cls=DecimalEncoder, indent=2)
        }

    except Exception as e:
        print(f"Error exporting user data: {str(e)}")
        return create_response(500, {'error': 'Failed to export user data'})

def delete_user_data(event, context):
    """
    DELETE /api/user
    Delete all user data (GDPR Article 17 - Right to erasure)

    This permanently deletes:
    - User profile
    - All agents
    - All chats and messages

    Request body (optional):
    {
        "confirmDelete": true,
        "reason": "optional reason for deletion"
    }
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        body = json.loads(event.get('body', '{}'))

        # Require explicit confirmation
        if not body.get('confirmDelete'):
            return create_response(400, {
                'error': 'Deletion not confirmed',
                'message': 'Please set confirmDelete: true to proceed with account deletion'
            })

        deletion_stats = {
            'agentsDeleted': 0,
            'chatsDeleted': 0,
            'messagesDeleted': 0
        }

        # ==========================================
        # 1. Delete all messages
        # ==========================================
        # First get all chat IDs for this user
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            ProjectionExpression='chatId'
        )
        chat_ids = [chat['chatId'] for chat in chats_response.get('Items', [])]

        # Handle pagination
        while 'LastEvaluatedKey' in chats_response:
            chats_response = chats_table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                ProjectionExpression='chatId',
                ExclusiveStartKey=chats_response['LastEvaluatedKey']
            )
            chat_ids.extend([chat['chatId'] for chat in chats_response.get('Items', [])])

        # Delete all messages for each chat
        for chat_id in chat_ids:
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
                    deletion_stats['messagesDeleted'] += 1

            # Handle pagination for messages
            while 'LastEvaluatedKey' in messages_response:
                messages_response = messages_table.query(
                    KeyConditionExpression=Key('chatId').eq(chat_id),
                    ProjectionExpression='chatId, #ts',
                    ExpressionAttributeNames={'#ts': 'timestamp'},
                    ExclusiveStartKey=messages_response['LastEvaluatedKey']
                )

                with messages_table.batch_writer() as batch:
                    for msg in messages_response.get('Items', []):
                        batch.delete_item(Key={
                            'chatId': msg['chatId'],
                            'timestamp': msg['timestamp']
                        })
                        deletion_stats['messagesDeleted'] += 1

        # ==========================================
        # 2. Delete all chats
        # ==========================================
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            ProjectionExpression='userId, chatId'
        )

        with chats_table.batch_writer() as batch:
            for chat in chats_response.get('Items', []):
                batch.delete_item(Key={
                    'userId': chat['userId'],
                    'chatId': chat['chatId']
                })
                deletion_stats['chatsDeleted'] += 1

        # Handle pagination
        while 'LastEvaluatedKey' in chats_response:
            chats_response = chats_table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                ProjectionExpression='userId, chatId',
                ExclusiveStartKey=chats_response['LastEvaluatedKey']
            )

            with chats_table.batch_writer() as batch:
                for chat in chats_response.get('Items', []):
                    batch.delete_item(Key={
                        'userId': chat['userId'],
                        'chatId': chat['chatId']
                    })
                    deletion_stats['chatsDeleted'] += 1

        # ==========================================
        # 3. Delete all agents
        # ==========================================
        agents_response = agents_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            ProjectionExpression='userId, agentId'
        )

        with agents_table.batch_writer() as batch:
            for agent in agents_response.get('Items', []):
                batch.delete_item(Key={
                    'userId': agent['userId'],
                    'agentId': agent['agentId']
                })
                deletion_stats['agentsDeleted'] += 1

        # Handle pagination
        while 'LastEvaluatedKey' in agents_response:
            agents_response = agents_table.query(
                KeyConditionExpression=Key('userId').eq(user_id),
                ProjectionExpression='userId, agentId',
                ExclusiveStartKey=agents_response['LastEvaluatedKey']
            )

            with agents_table.batch_writer() as batch:
                for agent in agents_response.get('Items', []):
                    batch.delete_item(Key={
                        'userId': agent['userId'],
                        'agentId': agent['agentId']
                    })
                    deletion_stats['agentsDeleted'] += 1

        # ==========================================
        # 4. Delete user profile
        # ==========================================
        users_table.delete_item(
            Key={'userId': user_id}
        )

        return create_response(200, {
            'success': True,
            'message': 'All user data has been permanently deleted',
            'stats': deletion_stats,
            'note': 'Please also delete your Cognito account from the authentication settings'
        })

    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Error deleting user data: {str(e)}")
        return create_response(500, {'error': 'Failed to delete user data'})

def get_privacy_info(event, context):
    """
    GET /api/user/privacy
    Get information about what data is stored (GDPR Article 15 - Right of access)
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        # Count user's data
        stats = {
            'hasProfile': False,
            'agentCount': 0,
            'chatCount': 0,
            'messageCount': 0
        }

        # Check profile
        user_response = users_table.get_item(
            Key={'userId': user_id}
        )
        stats['hasProfile'] = 'Item' in user_response

        # Count agents
        agents_response = agents_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            Select='COUNT'
        )
        stats['agentCount'] = agents_response.get('Count', 0)

        # Count chats
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            Select='COUNT'
        )
        stats['chatCount'] = chats_response.get('Count', 0)

        # Get chat IDs to count messages
        chats_response = chats_table.query(
            KeyConditionExpression=Key('userId').eq(user_id),
            ProjectionExpression='chatId'
        )

        for chat in chats_response.get('Items', []):
            msg_count = messages_table.query(
                KeyConditionExpression=Key('chatId').eq(chat['chatId']),
                Select='COUNT'
            )
            stats['messageCount'] += msg_count.get('Count', 0)

        return create_response(200, {
            'success': True,
            'userId': user_id,
            'dataStored': stats,
            'dataCategories': [
                {
                    'category': 'Profile Information',
                    'description': 'Email, name, and preferences',
                    'retention': 'Until account deletion'
                },
                {
                    'category': 'AI Agents',
                    'description': 'Custom agent configurations you created',
                    'retention': 'Until deleted or account deletion'
                },
                {
                    'category': 'Chat History',
                    'description': 'Conversations with AI agents',
                    'retention': 'Until deleted or account deletion'
                },
                {
                    'category': 'Usage Logs',
                    'description': 'API request logs for debugging',
                    'retention': '30 days'
                }
            ],
            'rights': {
                'access': 'GET /api/user/export - Download all your data',
                'erasure': 'DELETE /api/user - Delete all your data',
                'portability': 'Data export is provided in JSON format'
            }
        })

    except Exception as e:
        print(f"Error getting privacy info: {str(e)}")
        return create_response(500, {'error': 'Failed to get privacy information'})
