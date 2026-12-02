import React, { type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children?: ReactNode;
  /** Custom fallback UI. Receives the error and a function that resets the boundary. */
  fallback?: (props: { error: Error; resetErrorBoundary: () => void }) => ReactNode;
  /** Called once an error has been caught, e.g. to send it to a logging service. */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  /** The boundary resets itself when one of these values changes (e.g. the current route). */
  resetKeys?: unknown[];
}

interface ErrorBoundaryState {
  error: Error | null;
}

const haveResetKeysChanged = (previous: unknown[] = [], next: unknown[] = []) =>
  previous.length !== next.length || previous.some((value, index) => !Object.is(value, next[index]));

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps) {
    if (this.state.error && haveResetKeysChanged(previousProps.resetKeys, this.props.resetKeys)) {
      this.resetErrorBoundary();
    }
  }

  resetErrorBoundary = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;

    if (!error) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback({ error, resetErrorBoundary: this.resetErrorBoundary });
    }

    return (
      <div role="alert" className="m-5 rounded border border-solid border-[#b71c1c] bg-[#ffebee] p-5">
        <h2 className="text-2xl font-bold">Something went wrong!</h2>
        <p className="my-2">An unexpected error occurred. You can try again or reload the page.</p>
        {process.env.NODE_ENV !== 'production' && (
          <pre className="whitespace-pre-wrap text-[#b71c1c]">{error.toString()}</pre>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={this.resetErrorBoundary}
            className="cursor-pointer rounded border-none bg-[#2e7d32] px-4 py-2 text-white"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded border-none bg-[#b71c1c] px-4 py-2 text-white"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
