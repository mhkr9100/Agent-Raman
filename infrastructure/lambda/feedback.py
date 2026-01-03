"""
Raman AI - Feedback Lambda Functions
Handles user feedback submission
"""

import json
import os
import uuid
from datetime import datetime
from decimal import Decimal
import boto3

# Initialize DynamoDB
dynamodb = boto3.resource('dynamodb')
feedback_table = dynamodb.Table(os.environ.get('FEEDBACK_TABLE', 'raman-feedback-prod'))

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

def get_user_email(event):
    """Extract user email from Cognito JWT claims"""
    try:
        claims = event.get('requestContext', {}).get('authorizer', {}).get('claims', {})
        return claims.get('email')
    except Exception:
        return None

def submit_feedback(event, context):
    """
    POST /api/feedback
    Submit user feedback
    """
    try:
        user_id = get_user_id(event)
        if not user_id:
            return create_response(401, {'error': 'Unauthorized'})

        body = json.loads(event.get('body', '{}'))

        # Validate required fields
        feedback_text = body.get('feedback', '').strip()
        if not feedback_text:
            return create_response(400, {'error': 'Feedback text is required'})

        # Limit feedback length (5000 chars max)
        if len(feedback_text) > 5000:
            feedback_text = feedback_text[:5000]

        # Generate unique feedback ID
        feedback_id = str(uuid.uuid4())
        timestamp = int(datetime.utcnow().timestamp() * 1000)

        # Get user email if available
        user_email = get_user_email(event)

        # Prepare feedback item
        feedback_item = {
            'feedbackId': feedback_id,
            'userId': user_id,
            'userEmail': user_email,
            'feedback': feedback_text,
            'category': body.get('category', 'general'),
            'rating': body.get('rating'),  # Optional 1-5 rating
            'userAgent': event.get('headers', {}).get('User-Agent', ''),
            'createdAt': timestamp,
            'status': 'new'  # new, reviewed, addressed
        }

        # Remove None values
        feedback_item = {k: v for k, v in feedback_item.items() if v is not None}

        # Save to DynamoDB
        feedback_table.put_item(Item=feedback_item)

        print(f"Feedback submitted: {feedback_id} from user {user_id}")

        return create_response(201, {
            'success': True,
            'message': 'Thank you for your feedback!',
            'feedbackId': feedback_id
        })

    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON body'})
    except Exception as e:
        print(f"Error submitting feedback: {str(e)}")
        return create_response(500, {'error': 'Failed to submit feedback'})
