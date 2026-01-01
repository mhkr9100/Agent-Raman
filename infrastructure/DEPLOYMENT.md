# Raman AI - Backend Deployment Guide

This guide covers deploying the DynamoDB + Lambda backend infrastructure using AWS SAM.

## Prerequisites

1. **AWS CLI** configured with appropriate credentials
   ```bash
   aws configure
   ```

2. **AWS SAM CLI** installed
   ```bash
   # macOS
   brew install aws-sam-cli

   # Windows
   choco install aws-sam-cli

   # Linux
   pip install aws-sam-cli
   ```

3. **Existing Cognito User Pool** (from your frontend auth setup)
   - You'll need the User Pool ID and ARN

## Deployment Steps

### 1. Navigate to infrastructure directory

```bash
cd infrastructure
```

### 2. Build the SAM application

```bash
sam build
```

### 3. Deploy (first time)

For the initial deployment, use guided mode:

```bash
sam deploy --guided
```

You'll be prompted for:
- **Stack Name**: `raman-ai-backend` (or your preferred name)
- **AWS Region**: Your preferred region (e.g., `us-east-1`)
- **CognitoUserPoolId**: Your existing Cognito User Pool ID
- **CognitoUserPoolArn**: Your Cognito User Pool ARN
- **Environment**: `prod` or `dev`
- **Confirm changes before deploy**: Yes (recommended)
- **Allow SAM CLI IAM role creation**: Yes
- **Save arguments to samconfig.toml**: Yes

### 4. Deploy (subsequent)

After the first deployment, simply run:

```bash
sam deploy
```

### 5. Get the API endpoint

After deployment, note the output:
```
Outputs:
  ApiEndpoint: https://xxxxxxxxxx.execute-api.region.amazonaws.com/prod
```

## Configure Frontend

Update your frontend `.env` file with the API endpoint:

```bash
VITE_API_ENDPOINT=https://xxxxxxxxxx.execute-api.region.amazonaws.com/prod
```

## API Endpoints

Once deployed, the following endpoints are available:

### Agents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/agents` | List all agents |
| POST | `/api/agents` | Create new agent |
| PUT | `/api/agents/{agentId}` | Update agent |
| DELETE | `/api/agents/{agentId}` | Delete agent |

### Chats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chats` | List all chats |
| GET | `/api/chats/{chatId}/messages` | Get chat messages |
| POST | `/api/chats/{chatId}/messages` | Send message |
| DELETE | `/api/chats/{chatId}` | Delete chat |

### Sync
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sync` | Sync local data with cloud |

### User/GDPR
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/privacy` | Get privacy info |
| GET | `/api/user/export` | Export all user data |
| DELETE | `/api/user` | Delete all user data |

## Authentication

All endpoints require a valid Cognito JWT token in the Authorization header:

```
Authorization: Bearer <id_token>
```

## Testing the Deployment

### Test with curl

```bash
# Get your Cognito token first (from browser dev tools or Amplify)
TOKEN="your-cognito-id-token"

# Test agents endpoint
curl -H "Authorization: Bearer $TOKEN" \
  https://your-api-id.execute-api.region.amazonaws.com/prod/api/agents
```

### Test sync endpoint

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"lastSyncTimestamp": 0, "agents": [], "chats": {}}' \
  https://your-api-id.execute-api.region.amazonaws.com/prod/api/sync
```

## DynamoDB Tables

The template creates 4 tables:

| Table | Primary Key | Sort Key | GSI |
|-------|-------------|----------|-----|
| raman-users-{env} | userId | - | - |
| raman-agents-{env} | userId | agentId | - |
| raman-chats-{env} | userId | chatId | UpdatedAtIndex |
| raman-messages-{env} | chatId | timestamp | - |

## Monitoring

### CloudWatch Logs

Each Lambda function creates a log group:
- `/aws/lambda/raman-ai-{function}-{env}`

### Viewing logs

```bash
# View recent logs for agents function
sam logs -n GetAgentsFunction --stack-name raman-ai-backend --tail
```

## Cleanup

To delete all resources:

```bash
sam delete --stack-name raman-ai-backend
```

**Warning**: This will delete all DynamoDB tables and data!

## Cost Estimation

With DynamoDB on-demand pricing:
- **DynamoDB**: ~$1.25 per million write requests, ~$0.25 per million read requests
- **Lambda**: Free tier includes 1M requests/month
- **API Gateway**: $3.50 per million requests

For a small app with ~1000 users, expect <$10/month.

## Troubleshooting

### CORS errors
The template includes CORS configuration. If you're still seeing errors:
1. Check that your frontend origin is allowed
2. Ensure OPTIONS responses return correct headers

### 401 Unauthorized
1. Verify Cognito User Pool ID and ARN are correct
2. Check that the JWT token is valid and not expired
3. Ensure the token is the `id_token`, not `access_token`

### 500 Internal Server Error
1. Check CloudWatch logs for the specific Lambda function
2. Verify DynamoDB table names match environment
3. Check IAM permissions for Lambda execution role

## Security Best Practices

1. **Never commit** `samconfig.toml` with sensitive data
2. Use **AWS Secrets Manager** for any API keys
3. Enable **DynamoDB encryption at rest** (enabled by default)
4. Configure **AWS WAF** for production API Gateway
5. Set up **CloudWatch alarms** for error rates
