import { Amplify } from 'aws-amplify';

const cognitoConfig = {
  Auth: {
    Cognito: {
      userPoolId: (import.meta as any).env?.VITE_COGNITO_USER_POOL_ID || 'us-east-2_xEXQwY2YQ',
      userPoolClientId: (import.meta as any).env?.VITE_COGNITO_CLIENT_ID || '31vv6j6v6i693nmpc5deoapd7i',
      // Support email/password login (primary method)
      signUpVerificationMethod: 'code' as const,
      loginWith: {
        email: true,
        username: false
      }
    }
  }
};

export const configureAmplify = () => {
  Amplify.configure(cognitoConfig);
};
