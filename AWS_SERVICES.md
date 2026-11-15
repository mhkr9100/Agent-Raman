# Scatter AI - AWS Services Documentation [DELETED]

> **STATUS UPDATE (Feb 2026):** All AWS services have been deleted/terminated to stop costs.
> - Amplify App `Raman_AI` (d1haqdftl80r44): **DELETED**
> - CloudFormation Stack `raman-ai-backend`: **DELETED**
> - S3 Buckets: **DELETED**

## Competition Submission: AWS Free Tier Compliance


## Competition Submission: AWS Free Tier Compliance

**Application Name:** Scatter AI
**Description:** Multi-agent AI orchestration platform with local Ollama and AWS Bedrock model support
**Region:** us-east-1 (N. Virginia)

---

## AWS Services Used

### 1. Amazon Cognito (Authentication)
**Purpose:** User authentication and JWT token management

**Justification:**
- Provides secure email-based registration and sign-in
- Issues JWT tokens for API Gateway authorization
- Handles password recovery and email verification
- Eliminates need to build custom auth system

**Free Tier:** 50,000 monthly active users (MAU) included
**Expected Usage:** < 100 MAU during competition
**Monthly Cost:** $0.00

### 2. Amazon DynamoDB (Database)
**Purpose:** NoSQL database for storing agents, chats, messages, groups, and feedback

**Tables:**
| Table | Purpose | RCU | WCU |
|-------|---------|-----|-----|
| raman-users-prod | User profiles | 5 | 5 |
| raman-agents-prod | AI agent configurations | 5 | 5 |
| raman-chats-prod | Chat sessions | 5 | 5 |
| raman-messages-prod | Chat messages | 5 | 5 |
| raman-feedback-prod | User feedback | 5 | 5 |

**Justification:**
- Serverless, scales automatically
- Single-digit millisecond latency
- Ideal for user-partitioned data (userId as partition key)
- TTL enabled on messages for automatic cleanup

**Free Tier:** 25 Read Capacity Units, 25 Write Capacity Units, 25 GB storage
**Our Allocation:** 25 RCU, 25 WCU total (exactly within Free Tier)
**Monthly Cost:** $0.00

### 3. AWS Lambda (Compute)
**Purpose:** Serverless backend functions for API operations

**Functions (13 total):**
- Agent CRUD: getAgents, createAgent, updateAgent, deleteAgent
- Chat operations: getChats, getMessages, sendMessage, deleteChat
- Data sync: syncData
- GDPR compliance: getPrivacyInfo, exportUserData, deleteUserData
- Feedback: submitFeedback

**Configuration:**
- Runtime: Python 3.11 / Node.js 22.x
- Memory: 256MB (default), 512MB (sync/export)
- Timeout: 30s (default), 60-120s (long operations)

**Justification:**
- Pay only for compute time used
- Auto-scales with demand
- No server management required
- Integrates natively with API Gateway and DynamoDB

**Free Tier:** 1 million requests/month, 400,000 GB-seconds compute
**Expected Usage:** < 50,000 requests/month (competition demo)
**Monthly Cost:** $0.00

### 4. Amazon API Gateway (HTTP API)
**Purpose:** RESTful API endpoints for frontend-backend communication

**Endpoints:**
- `/api/agents` - Agent management
- `/api/chats` - Chat operations
- `/api/groups` - Group management
- `/api/sync` - Data synchronization
- `/api/user/*` - GDPR compliance
- `/api/feedback` - User feedback
- `/api/invoke` - AI model invocation (Bedrock)

**Justification:**
- Serverless HTTP API (lower cost than REST API)
- Built-in Cognito JWT authorization
- CORS configuration for web frontend
- Automatic request throttling

**Free Tier:** 1 million HTTP API calls/month (first 12 months)
**Expected Usage:** < 100,000 requests/month
**Monthly Cost:** $0.00

### 5. AWS Amplify Hosting (Frontend)
**Purpose:** Static website hosting for React application

**Justification:**
- Automatic builds from Git repository
- Global CDN distribution
- SSL/TLS certificates included
- Simple deployment pipeline

**Free Tier:** 1,000 build minutes/month, 15 GB served/month, 5 GB storage
**Expected Usage:** < 10 builds/month, < 1 GB served
**Monthly Cost:** $0.00

### 6. Amazon Bedrock (AI Inference) - PAY-AS-YOU-GO
**Purpose:** Cloud-based AI model inference for supported models

**Models Used:**
- Amazon Titan Text (Premier, Express, Lite)
- Cohere Command R+, Command R
- Meta Llama, Mistral (all auto-enabled)

**Model Access (Jan 2025 Update):**
> ⚡ **All serverless models are now AUTO-ENABLED on first invoke.**
> No manual access request needed. The model access page has been retired.
> Simply invoke a model and it activates automatically for your account.

**Justification:**
- Access to frontier AI models without infrastructure
- Pay-per-token pricing (no idle costs)
- Supports both text and image generation
- Fallback when local models unavailable

**Cost Optimization:**
- Primary inference uses local Ollama models (FREE)
- Bedrock used only for cloud model requests
- Frontend defaults to local models when available

**Expected Usage:** < 100,000 input tokens, < 50,000 output tokens/month
**Estimated Cost:** ~$0.50-2.00/month (depending on model usage)

### 7. Amazon S3 (File Storage) - FREE TIER
**Purpose:** Store chat exports, task outputs, media files, and interval backups

**Use Cases:**
- Chat interval exports (JSON/PDF)
- Task execution outputs
- User-uploaded media
- Data export packages (GDPR)

**Justification:**
- Durable, scalable object storage
- Pre-signed URLs for secure access
- Lifecycle policies for auto-cleanup
- Cost-effective for infrequent access

**Free Tier:** 5 GB storage, 20,000 GET requests, 2,000 PUT requests
**Expected Usage:** < 1 GB storage, < 5,000 requests/month
**Monthly Cost:** $0.00

### 8. Amazon SQS (Message Queue) - FREE TIER
**Purpose:** Queue background tasks for async processing

**Use Cases:**
- Background agent task execution
- Scheduled job processing
- Export job queue
- Notification delivery

**Justification:**
- Decouples frontend from long-running tasks
- Automatic retry on failures
- Dead-letter queue for failed messages
- No server management

**Free Tier:** 1 million requests/month
**Expected Usage:** < 10,000 requests/month
**Monthly Cost:** $0.00

### 9. Amazon SNS (Notifications) - FREE TIER
**Purpose:** Send notifications when tasks complete or schedules trigger

**Use Cases:**
- Task completion alerts
- Scheduled job notifications
- Error alerts to users
- Webhook integrations

**Justification:**
- Multi-protocol support (email, SMS, HTTP)
- Fan-out to multiple subscribers
- No infrastructure to manage
- Integrates with EventBridge

**Free Tier:** 1 million publishes, 100,000 HTTP deliveries
**Expected Usage:** < 1,000 notifications/month
**Monthly Cost:** $0.00

### 10. Amazon EventBridge (Scheduler) - FREE TIER
**Purpose:** Schedule recurring tasks and agent jobs

**Use Cases:**
- Daily report generation
- Weekly summary tasks
- Periodic data cleanup
- Scheduled agent workflows

**Schedule Examples:**
```
rate(1 day)         → Every day
rate(1 hour)        → Every hour
cron(0 9 * * ? *)   → Daily at 9 AM UTC
cron(0 9 ? * MON *) → Every Monday at 9 AM UTC
```

**Justification:**
- Native AWS integration
- Cron and rate expressions
- No polling required
- Triggers Lambda directly

**Free Tier:** All custom events free, 14M scheduled invocations/month
**Expected Usage:** < 1,000 scheduled events/month
**Monthly Cost:** $0.00

### 11. AWS Step Functions (Workflow Orchestration) - FREE TIER
**Purpose:** Orchestrate multi-agent workflows with automatic retries

**Use Cases:**
- Content pipeline: Researcher → Copywriter → Designer
- Research deep-dive: Multiple agents in parallel
- Complex task chains with error handling
- Approval workflows

**Example Workflow:**
```
┌──────────┐     ┌───────────┐     ┌──────────┐
│ Research │ ──▶ │ Copywrite │ ──▶ │  Design  │
│  Agent   │     │   Agent   │     │  Agent   │
└──────────┘     └───────────┘     └──────────┘
     ↓                 ↓                 ↓
  Data           Draft Post         Image Prompt
```

**Justification:**
- Visual workflow designer
- Built-in error handling and retries
- Parallel and sequential execution
- State persistence

**Free Tier:** 4,000 state transitions/month
**Expected Usage:** < 500 workflow executions/month
**Monthly Cost:** $0.00

### 12. Amazon CloudWatch (Logging) - FREE TIER
**Purpose:** Centralized logging and monitoring

**Use Cases:**
- Lambda function logs
- API Gateway access logs
- Custom application metrics
- Error tracking and alerts

**Justification:**
- Native AWS integration
- Real-time log streaming
- Metric dashboards
- Alerting capabilities

**Free Tier:** 5 GB log ingestion, 5 GB log storage, 3 dashboards
**Expected Usage:** < 1 GB logs/month
**Monthly Cost:** $0.00

### 13. AWS Systems Manager Parameter Store - FREE TIER
**Purpose:** Secure storage for configuration and API keys

**Use Cases:**
- API keys storage
- Feature flags
- Environment configuration
- Secrets (alternative to Secrets Manager)

**Justification:**
- Free alternative to Secrets Manager
- Versioning and history
- IAM-based access control
- Integration with Lambda

**Free Tier:** 10,000 standard parameters, 10,000 API calls
**Expected Usage:** < 50 parameters, < 1,000 calls/month
**Monthly Cost:** $0.00

---

## Resource Optimization Strategies

### 1. DynamoDB Optimization
- **Provisioned Capacity Mode:** Set to exactly Free Tier limits (25 RCU/WCU)
- **GSI Throughput:** Minimal (2 RCU/WCU per index)
- **TTL Enabled:** Auto-deletes old messages to reduce storage
- **Point-in-Time Recovery:** DISABLED (saves ~$0.20/GB-month)
- **DynamoDB Streams:** DISABLED (reduces read costs)

### 2. Lambda Optimization
- **Memory Tuning:** 256MB default (cost-effective for most operations)
- **X-Ray Tracing:** DISABLED (saves ~$5/million traces)
- **Cold Start Mitigation:** Small function sizes, shared layers
- **Timeout Optimization:** Minimal timeouts to prevent runaway costs

### 3. API Gateway Optimization
- **HTTP API vs REST API:** Using HTTP API (70% lower cost)
- **No Custom Domain:** Uses default API Gateway URL
- **Request Validation:** Client-side to reduce failed requests

### 4. Frontend Optimization
- **Local-First Architecture:** Uses IndexedDB for offline storage
- **Lazy Loading:** Components loaded on demand
- **API Caching:** Reduces redundant API calls
- **Ollama Primary:** Defaults to free local models

### 5. Bedrock Cost Mitigation
- **Local Model Priority:** Ollama models used by default
- **Smaller Models First:** Llama 3.2 1B/3B for simple tasks
- **Token Limits:** Configurable max tokens per request
- **Streaming Disabled:** Reduces API call overhead

---

## Expected Monthly Costs

| Service | Free Tier | Our Usage | Cost |
|---------|-----------|-----------|------|
| Cognito | 50,000 MAU | < 100 MAU | $0.00 |
| DynamoDB | 25 RCU/WCU, 25 GB | 25 RCU/WCU, < 1 GB | $0.00 |
| Lambda | 1M requests | < 50K requests | $0.00 |
| API Gateway | 1M requests | < 100K requests | $0.00 |
| Amplify | 1000 min, 15 GB | < 10 min, < 1 GB | $0.00 |
| S3 | 5 GB, 20K GET | < 1 GB, < 5K requests | $0.00 |
| SQS | 1M requests | < 10K requests | $0.00 |
| SNS | 1M publishes | < 1K notifications | $0.00 |
| EventBridge | 14M invocations | < 1K schedules | $0.00 |
| Step Functions | 4K transitions | < 500 workflows | $0.00 |
| CloudWatch | 5 GB logs | < 1 GB logs | $0.00 |
| Parameter Store | 10K params | < 50 params | $0.00 |
| Bedrock | N/A (pay-per-use) | Minimal | ~$0.50-2.00 |
| **TOTAL** | | | **~$0.50-2.00/month** |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SCATTER AI ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │   FRONTEND   │    │     AUTH     │    │   DATABASE   │                   │
│  │  React SPA   │───▶│   Cognito    │    │  DynamoDB    │                   │
│  │  (Amplify)   │    │  User Pool   │    │  (5 Tables)  │                   │
│  └──────┬───────┘    └──────────────┘    └──────▲───────┘                   │
│         │                                        │                           │
│         │ HTTPS                                  │                           │
│         ▼                                        │                           │
│  ┌──────────────┐    ┌──────────────┐           │      ┌──────────────┐     │
│  │  API GATEWAY │───▶│    LAMBDA    │───────────┴─────▶│      S3      │     │
│  │  (HTTP API)  │    │  (15+ Funcs) │                   │  (Exports)   │     │
│  └──────────────┘    └──────┬───────┘                   └──────────────┘     │
│                             │                                                 │
│         ┌───────────────────┼───────────────────┬───────────────────┐        │
│         │                   │                   │                   │        │
│         ▼                   ▼                   ▼                   ▼        │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐   │
│  │    LOCAL     │    │   BEDROCK    │    │     SQS      │    │   SNS    │   │
│  │   OLLAMA     │    │   (Cloud)    │    │   (Queue)    │    │ (Notify) │   │
│  │   (Free)     │    │  (Pay/Use)   │    │              │    │          │   │
│  └──────────────┘    └──────────────┘    └──────┬───────┘    └──────────┘   │
│                                                  │                           │
│                      ┌───────────────────────────┘                           │
│                      │                                                       │
│         ┌────────────┼────────────────────────────┐                          │
│         ▼            ▼                            ▼                          │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │    PRISM     │    │ EVENTBRIDGE  │    │    STEP      │                   │
│  │ ORCHESTRATOR │    │ (Scheduler)  │    │  FUNCTIONS   │                   │
│  │              │    │              │    │ (Workflows)  │                   │
│  └──────────────┘    └──────────────┘    └──────────────┘                   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                         MONITORING LAYER                              │   │
│  │  CloudWatch Logs │ Parameter Store │ CloudWatch Metrics │ Budgets    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Step Functions Workflow Example

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CONTENT PIPELINE WORKFLOW                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   User Prompt: "Create a LinkedIn post about AI trends"                      │
│         │                                                                    │
│         ▼                                                                    │
│   ┌──────────┐     ┌───────────┐     ┌──────────┐     ┌──────────┐         │
│   │  START   │────▶│ Researcher│────▶│Copywriter│────▶│ Designer │         │
│   └──────────┘     └───────────┘     └───────────┘     └──────────┘         │
│                          │                 │                 │               │
│                          ▼                 ▼                 ▼               │
│                    ┌──────────┐     ┌──────────┐     ┌──────────┐           │
│                    │ Research │     │  Draft   │     │  Image   │           │
│                    │   Data   │     │   Post   │     │  Prompt  │           │
│                    └──────────┘     └──────────┘     └──────────┘           │
│                                                             │               │
│                                                             ▼               │
│                                                      ┌──────────┐           │
│                                                      │   END    │           │
│                                                      │ (Output) │           │
│                                                      └──────────┘           │
│                                                                              │
│   Free Tier: 4,000 state transitions/month                                   │
│   This workflow = 4 transitions → ~1,000 workflows/month free                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Deployment Commands

```bash
# Build frontend
npm install
npm run build

# Deploy infrastructure (SAM)
cd infrastructure
sam build
sam deploy --parameter-overrides \
  Environment=prod \
  CognitoUserPoolId=us-east-1_R2j2oAqLJ

# Deploy backend
cd backend
sam build
sam deploy --parameter-overrides \
  Environment=prod \
  CognitoUserPoolId=us-east-1_R2j2oAqLJ \
  CognitoClientId=77205lmtu8fg6t1s3sgcidf7p9
```

---

## Monitoring & Cost Alerts

1. **AWS Budgets:** Set $10/month alert threshold
2. **CloudWatch Alarms:** Monitor Lambda errors and DynamoDB throttling
3. **Cost Explorer:** Weekly cost review

---

## Free Tier Compliance Checklist

### Core Services
- [x] DynamoDB: Provisioned capacity mode (25 RCU/WCU)
- [x] DynamoDB: Point-in-Time Recovery DISABLED
- [x] DynamoDB: Streams DISABLED
- [x] Lambda: X-Ray tracing DISABLED
- [x] Lambda: Memory optimized (256MB default)
- [x] API Gateway: HTTP API (not REST API)
- [x] Cognito: Under 50,000 MAU
- [x] Amplify: Under build/transfer limits

### New Services (All Free Tier)
- [x] S3: Using Standard storage class (5 GB free)
- [x] S3: Lifecycle rules for auto-cleanup
- [x] SQS: Standard queue (not FIFO - costs extra)
- [x] SNS: Standard topic (not SMS - costs extra)
- [x] EventBridge: Custom event bus
- [x] Step Functions: Standard workflows (not Express)
- [x] CloudWatch: Basic monitoring (not detailed)
- [x] Parameter Store: Standard parameters (not SecureString with KMS)

### Cost Optimization
- [x] Local models: Primary inference (Ollama) - FREE
- [x] Bedrock: Amazon Titan only (always available)
- [x] S3: Intelligent-Tiering for infrequent access
- [x] Lambda: Provisioned concurrency DISABLED
- [x] API Gateway: No usage plans/API keys

---

## Additional Free Tier Services to Consider

| Service | Free Tier | Potential Use | Status |
|---------|-----------|---------------|--------|
| AWS WAF | N/A | API protection | Not needed for demo |
| CloudFront | 1 TB/month | CDN for S3 | Optional |
| SES | 62,000 emails/month | Email notifications | Pending |
| Comprehend | 50K units/month | Sentiment analysis | Future |
| Textract | 1,000 pages/month | Document parsing | Future |
| Translate | 2M chars/month | Multi-language | Future |
| Polly | 5M chars/month | Text-to-speech | Future |
| Rekognition | 5,000 images/month | Image analysis | Future |

---

*Document generated for AWS Competition Submission*
*Last Updated: January 2026*
*Total AWS Services Used: 13 (12 Free Tier + 1 Pay-per-use)*
