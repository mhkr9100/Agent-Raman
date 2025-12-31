# Raman AI - Vibe Coding Workflow

## Overview
Your Raman AI project is configured for seamless development and deployment using AWS Amplify with automatic deployments from GitHub.

## Architecture
- **Frontend**: React + Vite + TypeScript
- **Authentication**: AWS Cognito (OAuth 2.0)
- **Backend**: AWS Lambda + API Gateway
- **AI Models**: AWS Bedrock
- **Hosting**: AWS Amplify
- **Repository**: GitHub

## Current Configuration

### AWS Cognito
- User Pool ID: `us-east-2_xEXQwY2YQ`
- Client ID: `31vv6j6v6i693nmpc5deoapd7i`
- Region: `us-east-2`
- OAuth Domain: `us-east-2xexqwy2yq.auth.us-east-2.amazoncognito.com`

### API Gateway
- Bedrock API Endpoint: `https://ndvoxvf87j.execute-api.us-east-2.amazonaws.com/prod/invoke`

### Amplify Deployment
- App URL: `https://main.ddu985fq6q48v.amplifyapp.com/`
- Branch: `main`

## Vibe Coding Workflow

### 1. Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### 2. Make Changes with Claude
Tell me what you want to build or change, and I'll:
- Write the code
- Test it locally
- Ensure it builds successfully
- Prepare it for deployment

### 3. Deploy to AWS Amplify
```bash
# Stage changes
git add .

# Commit with descriptive message
git commit -m "Your commit message"

# Push to GitHub (triggers automatic Amplify deployment)
git push origin main
```

### 4. Amplify Auto-Deployment
Once you push to GitHub:
1. AWS Amplify automatically detects the push
2. Runs the build using `amplify.yml` configuration
3. Deploys to production if build succeeds
4. Updates your app at `https://main.ddu985fq6q48v.amplifyapp.com/`

## Environment Variables

For local development, create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

For production, configure these in AWS Amplify Console:
- Go to AWS Amplify Console
- Select your app
- Go to Environment variables
- Add the same variables from `.env.example`

## Quick Commands

### Development
- `npm run dev` - Start local dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

### Git Workflow
- `git status` - Check current changes
- `git add .` - Stage all changes
- `git commit -m "message"` - Commit changes
- `git push origin main` - Deploy to production

## Features Implemented
- AWS Cognito authentication with OAuth
- AWS Bedrock AI model integration
- Multi-agent chat workspace
- Real-time conversation handling
- JWT-based API authorization
- Dark/Light theme support

## Next Steps
1. Tell me what feature you want to add
2. I'll code it for you
3. We'll test it locally
4. Push to Git
5. Amplify auto-deploys

Ready to vibe code! Just tell me what you want to build.
