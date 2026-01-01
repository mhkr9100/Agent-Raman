/**
 * Input sanitization utilities for security
 * Prevents XSS and other injection attacks
 */

/**
 * HTML entity map for escaping dangerous characters
 */
const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

/**
 * Escapes HTML special characters to prevent XSS
 */
export function escapeHtml(str: string): string {
  return str.replace(/[&<>"'`=/]/g, (char) => HTML_ENTITIES[char] || char);
}

/**
 * Sanitizes user input for safe display
 * Removes potential script injections while preserving safe content
 */
export function sanitizeUserInput(input: string, options?: {
  maxLength?: number;
  allowNewlines?: boolean;
}): string {
  const { maxLength = 10000, allowNewlines = true } = options || {};

  let sanitized = input;

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Remove potential script tags and event handlers
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/javascript:/gi, '');
  sanitized = sanitized.replace(/on\w+\s*=/gi, '');

  // Escape HTML entities
  sanitized = escapeHtml(sanitized);

  // Handle newlines
  if (!allowNewlines) {
    sanitized = sanitized.replace(/[\r\n]+/g, ' ');
  }

  // Trim whitespace
  sanitized = sanitized.trim();

  // Enforce max length
  if (sanitized.length > maxLength) {
    sanitized = sanitized.slice(0, maxLength);
  }

  return sanitized;
}

/**
 * Validates and sanitizes agent configuration
 */
export interface AgentConfigValidation {
  name: string;
  systemInstruction?: string;
  model?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: AgentConfigValidation;
}

export function validateAgentConfig(config: AgentConfigValidation): ValidationResult {
  const errors: string[] = [];

  // Validate name
  if (!config.name || typeof config.name !== 'string') {
    errors.push('Agent name is required');
  } else if (config.name.length < 1 || config.name.length > 100) {
    errors.push('Agent name must be between 1 and 100 characters');
  }

  // Validate system instruction
  if (config.systemInstruction && config.systemInstruction.length > 4000) {
    errors.push('System instruction must be less than 4000 characters');
  }

  // Validate model
  if (config.model && !/^[a-zA-Z0-9._\-/:]+$/.test(config.model)) {
    errors.push('Invalid model identifier format');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Return sanitized config
  return {
    valid: true,
    errors: [],
    sanitized: {
      name: sanitizeUserInput(config.name, { maxLength: 100, allowNewlines: false }),
      systemInstruction: config.systemInstruction
        ? sanitizeUserInput(config.systemInstruction, { maxLength: 4000 })
        : undefined,
      model: config.model,
    },
  };
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validates password strength
 */
export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return { valid: errors.length === 0, errors };
}

export default {
  escapeHtml,
  sanitizeUserInput,
  validateAgentConfig,
  isValidEmail,
  validatePassword,
};
