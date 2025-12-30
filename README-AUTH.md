
# Spectral Bedrock Lab: Authentication Guide

This application uses **AWS Cognito Hosted UI** for secure identity management.

## 1. Environment Configuration
Ensure your `.env` file contains the following variables (provided in `.env.template`):
- `VITE_COGNITO_REGION`
- `VITE_COGNITO_USER_POOL_ID`
- `VITE_COGNITO_CLIENT_ID`
- `VITE_COGNITO_DOMAIN`
- `VITE_REDIRECT_SIGN_IN`
- `VITE_REDIRECT_SIGN_OUT`

## 2. Authentication Flow
- The app initializes Amplify in `App.tsx` via `auth/cognitoConfig.ts`.
- Inference calls in `bedrockService.ts` automatically attempt to fetch a JWT `idToken`.
- If the token is found, it is added to the `Authorization` header as a Bearer token.
- If the API returns a `401 Unauthorized`, the app displays a graceful error message.

## 3. UI Elements
- **Status Bar**: Located at the top right, shows current email or a "Connect Cloud Identity" button.
- **Hosted UI**: Clicking "Connect" redirects the user to the Cognito-managed login/signup page.

## 4. Troubleshooting
- **Redirect Mismatch**: Ensure the `VITE_REDIRECT_SIGN_IN` exactly matches the "Allowed Callback URLs" in your Cognito App Client settings.
- **401 Errors**: If you receive 401s after logging in, verify that the Lambda Authorizer is correctly configured to validate the Cognito ID Token.
