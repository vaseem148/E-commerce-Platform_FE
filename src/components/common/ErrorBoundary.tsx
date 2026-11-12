import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from './ErrorState';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** When this changes the boundary clears, e.g. the current pathname. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  failed: boolean;
}

/**
 * Catches render errors and failed lazy chunks so the shopper gets a way
 * forward instead of a blank page. Navigating elsewhere clears the failure.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled render error', error, info.componentStack);
  }

  componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <ErrorState
          title="This page ran into a problem"
          description="Reloading usually fixes it. Your cart and account are safe."
          onRetry={() => window.location.reload()}
          retryLabel="Reload page"
          className="w-full max-w-xl"
        />
      </div>
    );
  }
}

export default ErrorBoundary;
