import { Amplify } from 'aws-amplify';

// Validate required environment variables at runtime
const validateEnvVars = () => {
  const userPoolId = (import.meta as any).env?.VITE_COGNITO_USER_POOL_ID;
  const userPoolClientId = (import.meta as any).env?.VITE_COGNITO_CLIENT_ID;

  if (!userPoolId || !userPoolClientId) {
    const missing = [];
    if (!userPoolId) missing.push('VITE_COGNITO_USER_POOL_ID');
    if (!userPoolClientId) missing.push('VITE_COGNITO_CLIENT_ID');

    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    console.error('Please ensure these are set in your .env file or hosting environment.');

    // In development, throw error. In production, this will be caught by error boundary.
    if ((import.meta as any).env?.DEV) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  return { userPoolId, userPoolClientId };
};

const createCognitoConfig = () => {
  const { userPoolId, userPoolClientId } = validateEnvVars();

  return {
    Auth: {
      Cognito: {
        userPoolId: userPoolId || '',
        userPoolClientId: userPoolClientId || '',
        signUpVerificationMethod: 'code' as const,
        loginWith: {
          email: true,
          username: false
        }
      }
    }
  };
};

export const configureAmplify = () => {
  const config = createCognitoConfig();
  Amplify.configure(config);
};
