import React, { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '../utils/logger';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary component to catch and handle React errors gracefully
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error
    logger.error('React Error Boundary caught an error', error, {
      componentStack: errorInfo.componentStack,
    });

    this.setState({ errorInfo });
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    window.location.href = '/';
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallback
          error={this.state.error}
          onReload={this.handleReload}
          onGoHome={this.handleGoHome}
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Default error fallback UI
 */
interface ErrorFallbackProps {
  error: Error | null;
  onReload: () => void;
  onGoHome: () => void;
}

export const ErrorFallback: React.FC<ErrorFallbackProps> = ({
  error,
  onReload,
  onGoHome,
}) => {
  const isDev = (import.meta as any).env?.DEV;

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#161B22] rounded-xl border border-[#30363D] p-8 text-center">
        {/* Error Icon */}
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#F85149]/10 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-[#F85149]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        {/* Error Message */}
        <h1 className="text-[#F0F6FC] text-xl font-semibold mb-2">
          Something went wrong
        </h1>
        <p className="text-[#8B949E] text-sm mb-6">
          We're sorry, but something unexpected happened. Please try reloading the page.
        </p>

        {/* Error Details (Development Only) */}
        {isDev && error && (
          <div className="mb-6 p-4 bg-[#0D1117] rounded-lg text-left">
            <p className="text-[#F85149] text-xs font-mono mb-2">
              {error.name}: {error.message}
            </p>
            {error.stack && (
              <pre className="text-[#8B949E] text-xs font-mono overflow-auto max-h-32">
                {error.stack}
              </pre>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onGoHome}
            className="flex-1 py-2.5 px-4 bg-[#21262D] text-[#F0F6FC] rounded-lg text-sm font-medium hover:bg-[#30363D] transition-all duration-200 active:scale-[0.98]"
          >
            Go Home
          </button>
          <button
            onClick={onReload}
            className="flex-1 py-2.5 px-4 bg-[#58A6FF] text-white rounded-lg text-sm font-medium hover:bg-[#58A6FF]/90 transition-all duration-200 active:scale-[0.98]"
          >
            Reload Page
          </button>
        </div>

        {/* Support Link */}
        <p className="text-[#8B949E] text-xs mt-6">
          If this problem persists, please{' '}
          <a
            href="mailto:support@ramanai.com"
            className="text-[#58A6FF] hover:underline"
          >
            contact support
          </a>
        </p>
      </div>
    </div>
  );
};

export default ErrorBoundary;
