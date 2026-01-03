/**
 * Auth Error Utilities
 * Translates Cognito/Amplify error messages to user-friendly messages
 */

// Error code to user-friendly message mapping
const errorMessages: Record<string, string> = {
  // Sign In Errors
  'UserNotFoundException': 'No account found with this email. Please sign up first.',
  'NotAuthorizedException': 'Incorrect password. Please try again.',
  'UserNotConfirmedException': 'Please verify your email first. Check your inbox for the verification code.',
  'PasswordResetRequiredException': 'You need to reset your password. Please use the forgot password option.',
  'TooManyRequestsException': 'Too many attempts. Please wait a moment and try again.',
  'TooManyFailedAttemptsException': 'Too many failed attempts. Please try again later.',
  'LimitExceededException': 'Request limit exceeded. Please try again later.',

  // Sign Up Errors
  'UsernameExistsException': 'An account with this email already exists. Please sign in instead.',
  'InvalidPasswordException': 'Password does not meet requirements. Use at least 8 characters with uppercase, lowercase, and numbers.',
  'InvalidParameterException': 'Please check your information and try again.',
  'CodeDeliveryFailureException': 'Failed to send verification code. Please try again.',

  // Verification Errors
  'CodeMismatchException': 'Invalid verification code. Please check and try again.',
  'ExpiredCodeException': 'This code has expired. Please request a new one.',
  'AliasExistsException': 'An account with this email already exists.',

  // Network/Config Errors
  'NetworkError': 'Unable to connect. Please check your internet connection.',
  'UserPoolNotConfigured': 'Authentication service is not configured. Please contact support.',
  'Auth UserPool not configured': 'Authentication service is temporarily unavailable. Please try again later.',

  // Generic Errors
  'Unknown': 'Something went wrong. Please try again.',
};

// Pattern-based error matching for messages that don't have specific codes
const errorPatterns: Array<{ pattern: RegExp; message: string }> = [
  { pattern: /user.*not.*found/i, message: 'No account found with this email. Please sign up first.' },
  { pattern: /incorrect.*password/i, message: 'Incorrect password. Please try again.' },
  { pattern: /password.*incorrect/i, message: 'Incorrect password. Please try again.' },
  { pattern: /invalid.*code/i, message: 'Invalid verification code. Please check and try again.' },
  { pattern: /code.*expired/i, message: 'This code has expired. Please request a new one.' },
  { pattern: /user.*exists/i, message: 'An account with this email already exists.' },
  { pattern: /email.*exists/i, message: 'An account with this email already exists.' },
  { pattern: /network/i, message: 'Unable to connect. Please check your internet connection.' },
  { pattern: /timeout/i, message: 'Request timed out. Please try again.' },
  { pattern: /userpool.*not.*configured/i, message: 'Authentication service is temporarily unavailable. Please try again later.' },
  { pattern: /password.*policy/i, message: 'Password does not meet requirements. Use at least 8 characters with uppercase, lowercase, and numbers.' },
  { pattern: /password.*requirement/i, message: 'Password does not meet requirements. Use at least 8 characters with uppercase, lowercase, and numbers.' },
  { pattern: /too many/i, message: 'Too many attempts. Please wait a moment and try again.' },
  { pattern: /not authorized/i, message: 'Incorrect password. Please try again.' },
];

export interface AuthError {
  name?: string;
  code?: string;
  message: string;
}

/**
 * Converts a Cognito/Amplify error to a user-friendly message
 */
export function getUserFriendlyErrorMessage(error: AuthError | Error | unknown): string {
  if (!error) {
    return errorMessages['Unknown'];
  }

  // Extract error details
  let errorCode: string | undefined;
  let errorMessage: string = '';
  let errorName: string | undefined;

  if (typeof error === 'object' && error !== null) {
    const err = error as AuthError;
    errorCode = err.code || err.name;
    errorMessage = err.message || '';
    errorName = err.name;
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  // Try to match by error code/name first
  if (errorCode && errorMessages[errorCode]) {
    return errorMessages[errorCode];
  }

  if (errorName && errorMessages[errorName]) {
    return errorMessages[errorName];
  }

  // Try to match by message patterns
  for (const { pattern, message } of errorPatterns) {
    if (pattern.test(errorMessage)) {
      return message;
    }
  }

  // Check for specific error message matches
  if (errorMessage && errorMessages[errorMessage]) {
    return errorMessages[errorMessage];
  }

  // Return the original message if it seems user-friendly (doesn't contain technical terms)
  const technicalTerms = ['exception', 'error', 'null', 'undefined', 'stack', 'trace', 'aws', 'cognito', 'amplify'];
  const lowerMessage = errorMessage.toLowerCase();
  const hasTechnicalTerms = technicalTerms.some(term => lowerMessage.includes(term));

  if (errorMessage && !hasTechnicalTerms && errorMessage.length < 150) {
    return errorMessage;
  }

  // Default fallback
  return errorMessages['Unknown'];
}

/**
 * Extracts error details for logging while returning user-friendly message
 */
export function processAuthError(error: unknown): { userMessage: string; technicalDetails: string } {
  const userMessage = getUserFriendlyErrorMessage(error);

  let technicalDetails = 'Unknown error';
  if (error instanceof Error) {
    technicalDetails = `${error.name}: ${error.message}`;
  } else if (typeof error === 'object' && error !== null) {
    technicalDetails = JSON.stringify(error);
  } else if (typeof error === 'string') {
    technicalDetails = error;
  }

  return { userMessage, technicalDetails };
}

export default getUserFriendlyErrorMessage;
