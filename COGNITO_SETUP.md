# AWS Cognito Setup Guide for Raman AI

## Current Issue
The authentication is not working because the Cognito User Pool Client needs to be configured to allow email/password authentication.

## Required AWS Cognito Configuration

### Step 1: Update Cognito User Pool Client Settings

1. Go to AWS Console → Cognito → User Pools
2. Select pool: `us-east-2_xEXQwY2YQ`
3. Go to "App Integration" → "App clients"
4. Select client: `31vv6j6v6i693nmpc5deoapd7i`

### Step 2: Enable Email/Password Authentication

In the App client settings, ensure these are configured:

#### Authentication Flows
✅ **Enable**:
- `ALLOW_USER_PASSWORD_AUTH` (Required for email/password login)
- `ALLOW_REFRESH_TOKEN_AUTH` (For token refresh)
- `ALLOW_USER_SRP_AUTH` (Secure Remote Password)

❌ **Disable** (Optional):
- `ALLOW_CUSTOM_AUTH` (not needed)

#### App Client Configuration
- **Client secret**: NONE (should be a public client)
- **Token expiration**: Default (or customize)
- **Prevent user existence errors**: ENABLED (recommended)

### Step 3: User Pool Settings

Go to "Sign-in experience" and verify:

#### Sign-in options
- ✅ Email
- ❌ Username (can be enabled if needed)
- ❌ Phone number (optional)

#### Password policy
Current recommended settings:
- Minimum length: 8 characters
- Require uppercase letters: YES
- Require lowercase letters: YES
- Require numbers: YES
- Require special characters: Optional

#### MFA (Multi-Factor Authentication)
- Optional (recommended for production)
- Can be "Optional" or "Required"

### Step 4: Verify Email Configuration

Go to "Messaging" → "Email":
- **FROM email address**: Verify you have a verified email or use Cognito's default
- **Email delivery**: Either Cognito (default) or SES

### Step 5: User Attributes

Ensure these attributes are configured:
- `email` - Required, Mutable
- `name` - Optional, Mutable

## Testing Authentication

### 1. Sign Up Flow
```
User fills form → Email/Password/Name → AWS Cognito sends verification code → User enters code → Account verified → Auto sign-in
```

### 2. Sign In Flow
```
User enters Email/Password → AWS Cognito verifies → Session created → User authenticated
```

## Common Issues & Solutions

### Issue 1: "User is not authenticated"
**Solution**: Make sure `ALLOW_USER_PASSWORD_AUTH` is enabled in the app client.

### Issue 2: "InvalidParameterException"
**Solution**: Check that the email format is valid and password meets requirements.

### Issue 3: "UserNotFoundException"
**Solution**: User needs to sign up first. Make sure auto-confirm is disabled for production.

### Issue 4: "CodeMismatchException"
**Solution**: Verification code is incorrect or expired. Request a new code.

### Issue 5: "NotAuthorizedException"
**Solution**: Wrong email/password combination.

## Environment Variables

Make sure these are set in AWS Amplify Console:

```bash
VITE_COGNITO_USER_POOL_ID=us-east-2_xEXQwY2YQ
VITE_COGNITO_CLIENT_ID=31vv6j6v6i693nmpc5deoapd7i
```

## AWS CLI Commands (Optional)

If you prefer to update via CLI:

```bash
# Update app client to allow password auth
aws cognito-idp update-user-pool-client \
  --user-pool-id us-east-2_xEXQwY2YQ \
  --client-id 31vv6j6v6i693nmpc5deoapd7i \
  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH ALLOW_USER_SRP_AUTH \
  --region us-east-2
```

## Next Steps After Configuration

1. Update the Cognito client settings as described above
2. Redeploy the app (it will automatically pick up the changes)
3. Test sign up with a new account
4. Verify email with the code sent to your inbox
5. Test sign in with the created account

## Support

If you encounter issues:
1. Check CloudWatch logs in AWS Console
2. Verify all settings match this guide
3. Test with AWS Amplify CLI: `amplify auth status`
4. Check the browser console for detailed error messages
