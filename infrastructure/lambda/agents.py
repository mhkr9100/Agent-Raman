"""
Raman AI - Agents Lambda Functions
Handles CRUD operations for AI agents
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
agents_table = dynamodb.Table(os.environ.get('AGENTS_TABLE', 'raman-agents-prod'))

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

def get_agents(event, context):
    """
    GET /api/agents
    Fetch all agents for the authenticated user
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        response = agents_table.query(
            KeyConditionExpression=Key('userId').eq(user_id)
        )

        agents = response.get('Items', [])

        return create_response(200, {
            'success': True,
            'agents': agents,
            'count': len(agents)
        })

    except Exception as e:
        print(f"Error fetching agents: {str(e)}")
        return create_response(500, {'error': 'Failed to fetch agents'})

def create_agent(event, context):
    """
    POST /api/agents
    Create a new AI agent
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        body = json.loads(event.get('body', '{}'))

        # Validate required fields
        if not body.get('name'):
            return create_response(400, {'error': 'Agent name is required'})
        if not body.get('model'):
            return create_response(400, {'error': 'Model is required'})

        # Generate unique agent ID
        agent_id = str(uuid.uuid4())
        timestamp = int(datetime.utcnow().timestamp() * 1000)

        # Prepare agent item
        agent = {
            'userId': user_id,
            'agentId': agent_id,
            'name': body['name'][:100],  # Limit name length
            'model': body['model'],
            'provider': body.get('provider', 'anthropic'),
            'role': body.get('role', 'Agent'),
            'config': {
                'systemInstruction': body.get('systemInstruction', '')[:4000],
                'temperature': Decimal(str(body.get('temperature', 0.7))),
                'maxTokens': int(body.get('maxTokens', 2048)),
                'topP': Decimal(str(body.get('topP', 1))),
                'topK': int(body.get('topK', 40))
            },
            'createdAt': timestamp,
            'updatedAt': timestamp
        }

        # Save to DynamoDB
        agents_table.put_item(Item=agent)

        return create_response(201, {
            'success': True,
            'agent': agent
        })

    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Error creating agent: {str(e)}")
        return create_response(500, {'error': 'Failed to create agent'})

def update_agent(event, context):
    """
    PUT /api/agents/{agentId}
    Update an existing agent
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        agent_id = event.get('pathParameters', {}).get('agentId')
        if not agent_id:
            return create_response(400, {'error': 'Agent ID is required'})

        body = json.loads(event.get('body', '{}'))
        timestamp = int(datetime.utcnow().timestamp() * 1000)

        # Build update expression
        update_parts = ['#updatedAt = :updatedAt']
        expression_names = {'#updatedAt': 'updatedAt'}
        expression_values = {':updatedAt': timestamp}

        # Add optional fields to update
        if 'name' in body:
            update_parts.append('#name = :name')
            expression_names['#name'] = 'name'
            expression_values[':name'] = body['name'][:100]

        if 'systemInstruction' in body:
            update_parts.append('#config.#systemInstruction = :systemInstruction')
            expression_names['#config'] = 'config'
            expression_names['#systemInstruction'] = 'systemInstruction'
            expression_values[':systemInstruction'] = body['systemInstruction'][:4000]

        if 'temperature' in body:
            update_parts.append('#config.#temperature = :temperature')
            expression_names['#config'] = 'config'
            expression_names['#temperature'] = 'temperature'
            expression_values[':temperature'] = Decimal(str(body['temperature']))

        # Execute update
        response = agents_table.update_item(
            Key={
                'userId': user_id,
                'agentId': agent_id
            },
            UpdateExpression='SET ' + ', '.join(update_parts),
            ExpressionAttributeNames=expression_names,
            ExpressionAttributeValues=expression_values,
            ReturnValues='ALL_NEW',
            ConditionExpression='attribute_exists(agentId)'
        )

        return create_response(200, {
            'success': True,
            'agent': response.get('Attributes')
        })

    except agents_table.meta.client.exceptions.ConditionalCheckFailedException:
        return create_response(404, {'error': 'Agent not found'})
    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Error updating agent: {str(e)}")
        return create_response(500, {'error': 'Failed to update agent'})

def delete_agent(event, context):
    """
    DELETE /api/agents/{agentId}
    Delete an agent and associated chats/messages
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        agent_id = event.get('pathParameters', {}).get('agentId')
        if not agent_id:
            return create_response(400, {'error': 'Agent ID is required'})

        # Delete agent
        agents_table.delete_item(
            Key={
                'userId': user_id,
                'agentId': agent_id
            },
            ConditionExpression='attribute_exists(agentId)'
        )

        # Note: In production, you'd also delete associated chats and messages
        # This could be done asynchronously via SQS/SNS for better performance

        return create_response(200, {
            'success': True,
            'message': 'Agent deleted successfully'
        })

    except agents_table.meta.client.exceptions.ConditionalCheckFailedException:
        return create_response(404, {'error': 'Agent not found'})
    except Exception as e:
        print(f"Error deleting agent: {str(e)}")
        return create_response(500, {'error': 'Failed to delete agent'})
