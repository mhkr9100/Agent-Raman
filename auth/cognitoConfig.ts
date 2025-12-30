
import { Amplify } from 'aws-amplify';

const cognitoConfig = {
  Auth: {
    Cognito: {
      userPoolId: (import.meta as any).env?.VITE_COGNITO_USER_POOL_ID || 'us-east-2_xEXQwY2YQ',
      userPoolClientId: (import.meta as any).env?.VITE_COGNITO_CLIENT_ID || '31vv6j6v6i693nmpc5deoapd7i',
      loginWith: {
        oauth: {
          domain: (import.meta as any).env?.VITE_COGNITO_DOMAIN?.replace('https://', '') || 'us-east-2xexqwy2yq.auth.us-east-2.amazoncognito.com',
          scopes: ['openid', 'email', 'profile', 'aws.cognito.signin.user.admin'],
          redirectSignIn: [(import.meta as any).env?.VITE_REDIRECT_SIGN_IN || 'https://main.ddu985fq6q48v.amplifyapp.com/'],
          redirectSignOut: [(import.meta as any).env?.VITE_REDIRECT_SIGN_OUT || 'https://main.ddu985fq6q48v.amplifyapp.com/'],
          responseType: 'code' as const
        }
      }
    }
  }
};

export const configureAmplify = () => {
  Amplify.configure(cognitoConfig);
};
