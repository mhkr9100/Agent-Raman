# Raman AI Cloud Storage Backend

AWS SAM-based backend for cross-device data synchronization using DynamoDB.

## Prerequisites

1. **AWS CLI** configured with credentials
2. **AWS SAM CLI** installed
3. **Cognito User Pool** already created (get the Pool ID)

## Quick Deploy

```bash
cd backend

# Install dependencies
cd src && npm install && cd ..

# Build
sam build

# Deploy (first time - guided)
sam deploy --guided

# Deploy (subsequent times)
sam deploy
```

## Configuration

During `sam deploy --guided`, you'll be prompted for:

- **Stack Name**: `raman-ai-backend`
- **AWS Region**: `us-east-1` (recommended)
- **Environment**: `prod`
- **CognitoUserPoolId**: Your Cognito User Pool ID

## After Deployment

1. Get the API endpoint from the stack outputs:
   ```bash
   aws cloudformation describe-stacks \
     --stack-name raman-ai-backend \
     --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
     --output text
   ```

2. Add it to your frontend `.env`:
   ```env
   VITE_API_ENDPOINT=https://xxx.execute-api.us-east-1.amazonaws.com/prod
   ```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/agents` | List all agents |
| POST | `/api/agents` | Create agent |
| PUT | `/api/agents/{id}` | Update agent |
| DELETE | `/api/agents/{id}` | Delete agent |
| GET | `/api/groups` | List all groups |
| POST | `/api/groups` | Create group |
| PUT | `/api/groups/{id}` | Update group |
| DELETE | `/api/groups/{id}` | Delete group |
| GET | `/api/chats` | List all chats |
| GET | `/api/chats/{id}/messages` | Get chat messages |
| POST | `/api/chats/{id}/messages` | Send message |
| DELETE | `/api/chats/{id}` | Delete chat |
| POST | `/api/sync` | Bidirectional sync |
| GET | `/api/user/privacy` | Privacy info |
| GET | `/api/user/export` | Export all data |
| DELETE | `/api/user` | Delete account |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     API Gateway                          │
│              (JWT Auth via Cognito)                      │
└────────────────────────┬────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Agents    │  │   Groups    │  │   Chats     │
│   Lambda    │  │   Lambda    │  │   Lambda    │
└──────┬──────┘  └──────┬──────┘  └──────┬──────┘
       │                │                │
       ▼                ▼                ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Agents    │  │   Groups    │  │   Chats     │
│  DynamoDB   │  │  DynamoDB   │  │  DynamoDB   │
└─────────────┘  └─────────────┘  └─────────────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │  Messages   │
                                 │  DynamoDB   │
                                 └─────────────┘
```

## Sync Flow

1. Client stores changes locally in IndexedDB
2. On sync trigger (login, interval, manual):
   - Client sends new/updated data since `lastSyncTimestamp`
   - Server merges with cloud data (last-write-wins)
   - Server returns data updated since `lastSyncTimestamp`
   - Client merges cloud data into local storage
   - Client updates `lastSyncTimestamp`

## Costs (Estimated)

With PAY_PER_REQUEST billing:
- **DynamoDB**: ~$1.25 per million writes, ~$0.25 per million reads
- **Lambda**: Free tier covers most usage
- **API Gateway**: $1 per million requests

For a typical user: **< $1/month**

## Local Development

```bash
# Start local API
sam local start-api

# Test a function
sam local invoke GetAgentsFunction --event events/get-agents.json
```

## Cleanup

```bash
sam delete --stack-name raman-ai-backend
```
