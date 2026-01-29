# Raman AI 

A multi-model AI chat application that supports both local (Ollama) and cloud (AWS Bedrock) AI models. Built with React, TypeScript, and AWS serverless services.

## Features

- **Multi-Model Support**: Use Claude, Llama, Mistral, Titan, Cohere, and local Ollama models
- **Local-First Architecture**: Run fully offline with Ollama, or connect to AWS Bedrock for cloud models
- **WhatsApp-Style Chat Interface**: Combined chat list sorted by recent activity
- **Agent Groups**: Create groups of AI agents for multi-agent conversations
- **@ Mentions**: Tag specific agents in group conversations
- **Cloud Sync**: Sync agents, groups, and chat history across devices
- **Authentication**: AWS Cognito-based user authentication

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: AWS SAM, Lambda, API Gateway, DynamoDB
- **Auth**: AWS Cognito
- **AI Models**: AWS Bedrock (Claude, Llama, Mistral, Titan, Cohere), Ollama (local)

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn
- AWS CLI configured (for cloud features)
- SAM CLI (for backend deployment)
- Ollama (optional, for local models)

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd Raman_AI
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
# AWS Cognito (required for auth)
VITE_COGNITO_USER_POOL_ID=your-user-pool-id
VITE_COGNITO_CLIENT_ID=your-client-id

# AWS Bedrock API (optional - enables cloud models)
VITE_BEDROCK_API_ENDPOINT=https://your-api.execute-api.region.amazonaws.com/prod/api/invoke

# Cloud Storage API (optional - enables sync)
VITE_API_ENDPOINT=https://your-api.execute-api.region.amazonaws.com/prod
```

5. Start development server:
```bash
npm run dev
```

### Backend Deployment

1. Navigate to backend directory:
```bash
cd backend
```

2. Build the SAM application:
```bash
sam build
```

3. Deploy to AWS:
```bash
sam deploy --guided
```

### Running Local Models

1. Install Ollama: https://ollama.ai

2. Pull models:
```bash
ollama pull qwen2.5:7b
ollama pull llama3.2:3b
ollama pull gemma2:9b
```

3. Start Ollama server and run the app in local-only mode (without Bedrock endpoint)

## Project Structure

```
Raman_AI/
├── components/          # React components
├── services/           # API services (Bedrock, local models, cloud sync)
├── hooks/              # Custom React hooks
├── auth/               # Cognito configuration
├── prism/              # AI orchestrator configuration
├── constants/          # Theme and app constants
├── backend/            # AWS SAM backend
│   ├── src/           # Lambda functions
│   └── template.yaml  # SAM template
└── types.ts           # TypeScript type definitions
```

## Supported Models

### Cloud Models (AWS Bedrock)
- **Anthropic**: Claude Sonnet 4, Claude 3.5 Sonnet/Haiku, Claude 3 Opus/Sonnet/Haiku
- **Meta**: Llama 3.2 (1B-90B), Llama 3.1 (8B-405B)
- **Mistral**: Mistral Large 2, Mistral Small
- **Amazon**: Titan Text Premier/Express/Lite
- **Cohere**: Command R+, Command R

### Local Models (Ollama)
- **Qwen**: Qwen 2.5 (3B, 7B, Coder)
- **Llama**: Llama 3.2 (1B, 3B), Llama 3.1 8B
- **Gemma**: Gemma 2 (2B, 9B)
- **Mistral**: Mistral 7B
- **Code**: Code Llama 7B, DeepSeek Coder 6.7B

## License

MIT
