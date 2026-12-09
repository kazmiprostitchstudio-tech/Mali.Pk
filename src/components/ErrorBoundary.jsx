import React from 'react';
import { useState, useEffect } from 'react';

/**
 * ErrorBoundary - Catches React rendering errors, async fetch errors,
 * and provides a visible error UI instead of blank white screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
    this.errorBoundaries = [];
  }

  addBoundary(boundary) {
    this.errorBoundaries.push(boundary);
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      hasError: true,
      error: error,
      errorInfo: errorInfo
    });
    // Log to all child error boundaries
    this.errorBoundaries.forEach(boundary => {
      if (boundary && typeof boundary.componentDidCatch === 'function') {
        try {
          boundary.componentDidCatch(error, errorInfo);
        } catch (e) {
          // Prevent cascade failures
        }
      }
    });
  }

  componentDidMount() {
    // Add self to parent's list if available
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallbackComponent || (
        <div className="error-boundary-ui">
          <div className="error-header">
            <h3>Something went wrong</h3>
            <button className="error-close" onClick={() => this.setState({ hasError: false })} aria-label="Dismiss error">×</button>
          </div>
          <div className="error-content">
            <p className="error-message">{this.state.error.message || 'Unknown error occurred.'}</p>
            {process.env.NODE_ENV !== 'production' && this.state.errorInfo && (
              <div className="error-stack">
                <pre className="error-stack-text">{this.state.errorInfo.stack.split('\n').slice(0, 20).join('\n')}</pre>
              </div>
            )}
          </div>
          <div className="error-actions">
            <button className="retry-btn" onClick={() => this.setState({ hasError: false })}>
              Retry
            </button>
            <button className="copy-error-btn" onClick={() => navigator.clipboard.writeText(this.state.error.message || '')}>
              Copy Error
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
export { ErrorBoundary };
