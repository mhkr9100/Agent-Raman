import { Amplify } from 'aws-amplify';

// Check if running in local-only mode (no auth required)
export const isLocalOnlyMode = (): boolean => {
  const userPoolId = (import.meta as any).env?.VITE_COGNITO_USER_POOL_ID;
  const userPoolClientId = (import.meta as any).env?.VITE_COGNITO_CLIENT_ID;
  return !userPoolId || !userPoolClientId;
};

// Check for auth environment variables (optional in local mode)
const getAuthConfig = () => {
  const userPoolId = (import.meta as any).env?.VITE_COGNITO_USER_POOL_ID;
  const userPoolClientId = (import.meta as any).env?.VITE_COGNITO_CLIENT_ID;

  if (!userPoolId || !userPoolClientId) {
    console.log('Running in local-only mode (no Cognito auth configured)');
    console.log('To enable cloud features, set VITE_COGNITO_USER_POOL_ID and VITE_COGNITO_CLIENT_ID');
    return null;
  }

  return { userPoolId, userPoolClientId };
};

const createCognitoConfig = () => {
  const authConfig = getAuthConfig();

  // Return minimal config if no auth configured
  if (!authConfig) {
    return null;
  }

  return {
    Auth: {
      Cognito: {
        userPoolId: authConfig.userPoolId,
        userPoolClientId: authConfig.userPoolClientId,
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
  if (config) {
    Amplify.configure(config);
    console.log('Amplify configured with Cognito auth');
  } else {
    console.log('Amplify not configured - running in local-only mode');
  }
};
