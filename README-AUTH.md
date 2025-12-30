
# Spectral Bedrock Lab: Cognito Integration Guide

Identity management for the Bedrock Laboratory is powered by **AWS Cognito** via the Hosted UI.

## 1. Setup Instructions

### Environment Variables
Duplicate `.env.template` to `.env` and ensure the values match your AWS deployment:
- `VITE_COGNITO_REGION`: The region where your User Pool resides (e.g., `us-east-2`).
- `VITE_COGNITO_USER_POOL_ID`: Your Cognito User Pool ID.
- `VITE_COGNITO_CLIENT_ID`: Your Cognito App Client ID.
- `VITE_COGNITO_DOMAIN`: The domain for your Cognito Hosted UI (include `https://`).
- `VITE_REDIRECT_SIGN_IN`: The URL to redirect to after signing in (must be exactly as configured in Cognito).

## 2. Authentication Flow

- **Non-Blocking Entry**: The application is accessible without login, allowing users to browse models and UI.
- **Inference Bridge**: Inference calls (`invokeBedrockModel`) will automatically attempt to attach a JWT ID Token from the Amplify session.
- **Hosted UI**: The "Connect Cloud Identity" button triggers the Cognito Hosted UI flow.
- **Token Handling**: Tokens are retrieved using Amplify v6's `fetchAuthSession()` for every request to ensure they are fresh and valid.

## 3. Authorization Errors

- If a user attempts to "Hire" or "Send" without being logged in, they will receive a prompt to connect their identity.
- If the backend returns a `401 Unauthorized`, the app will show a clear message and provide a sign-in action.

## 4. Cognito App Client Configuration
Ensure your Cognito App Client is configured with:
- **Allowed Callback URLs**: Match `VITE_REDIRECT_SIGN_IN`.
- **Allowed Sign-out URLs**: Match `VITE_REDIRECT_SIGN_OUT`.
- **OAuth 2.0 Grant Types**: `Authorization code grant`.
- **OAuth 2.0 Scopes**: `openid`, `email`, `profile`.
