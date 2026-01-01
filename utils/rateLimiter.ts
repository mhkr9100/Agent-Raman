/**
 * Client-side rate limiting utility
 * Prevents excessive API calls and provides user feedback
 */

interface RateLimitConfig {
  maxRequests: number;      // Maximum requests allowed
  windowMs: number;         // Time window in milliseconds
  retryAfterMs?: number;    // Optional custom retry delay
}

interface RateLimitState {
  requests: number[];       // Timestamps of recent requests
  isLimited: boolean;       // Current limit status
  retryAfter: number | null; // When rate limit expires
}

/**
 * Token bucket rate limiter implementation
 */
export class RateLimiter {
  private config: RateLimitConfig;
  private state: RateLimitState;

  constructor(config: RateLimitConfig) {
    this.config = {
      maxRequests: config.maxRequests || 30,
      windowMs: config.windowMs || 60000, // 1 minute default
      retryAfterMs: config.retryAfterMs,
    };
    this.state = {
      requests: [],
      isLimited: false,
      retryAfter: null,
    };
  }

  /**
   * Clean up expired request timestamps
   */
  private cleanup(): void {
    const now = Date.now();
    this.state.requests = this.state.requests.filter(
      (timestamp) => now - timestamp < this.config.windowMs
    );
  }

  /**
   * Check if a new request is allowed
   */
  canMakeRequest(): boolean {
    this.cleanup();
    return this.state.requests.length < this.config.maxRequests;
  }

  /**
   * Record a new request
   */
  recordRequest(): void {
    this.state.requests.push(Date.now());
  }

  /**
   * Get remaining requests in current window
   */
  getRemainingRequests(): number {
    this.cleanup();
    return Math.max(0, this.config.maxRequests - this.state.requests.length);
  }

  /**
   * Get time until rate limit resets (in ms)
   */
  getResetTime(): number {
    if (this.state.requests.length === 0) return 0;
    const oldestRequest = Math.min(...this.state.requests);
    return Math.max(0, this.config.windowMs - (Date.now() - oldestRequest));
  }

  /**
   * Execute a function with rate limiting
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (!this.canMakeRequest()) {
      const resetTime = this.getResetTime();
      throw new RateLimitError(
        `Rate limit exceeded. Please wait ${Math.ceil(resetTime / 1000)} seconds.`,
        resetTime
      );
    }

    this.recordRequest();
    return fn();
  }

  /**
   * Reset the rate limiter
   */
  reset(): void {
    this.state = {
      requests: [],
      isLimited: false,
      retryAfter: null,
    };
  }
}

/**
 * Custom error for rate limiting
 */
export class RateLimitError extends Error {
  retryAfter: number;

  constructor(message: string, retryAfter: number) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

/**
 * Exponential backoff utility for retries
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: Error) => void;
  }
): Promise<T> {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    maxDelay = 30000,
    onRetry,
  } = options || {};

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        // Calculate delay with exponential backoff + jitter
        const delay = Math.min(
          baseDelay * Math.pow(2, attempt) + Math.random() * 1000,
          maxDelay
        );

        onRetry?.(attempt + 1, lastError);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

/**
 * Debounce utility for preventing rapid successive calls
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Throttle utility for limiting function call frequency
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  let lastArgs: Parameters<T> | null = null;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
        if (lastArgs) {
          fn(...lastArgs);
          lastArgs = null;
        }
      }, limit);
    } else {
      lastArgs = args;
    }
  };
}

// Default rate limiter instance for API calls
export const apiRateLimiter = new RateLimiter({
  maxRequests: 30,
  windowMs: 60000, // 30 requests per minute
});

// Rate limiter for message sending
export const messageRateLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 10000, // 10 messages per 10 seconds
});

export default {
  RateLimiter,
  RateLimitError,
  withRetry,
  debounce,
  throttle,
  apiRateLimiter,
  messageRateLimiter,
};
