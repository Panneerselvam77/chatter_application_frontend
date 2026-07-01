// src/components/common/ErrorBoundary.jsx
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="cb-empty-state" style={{ height: '100vh' }}>
          <div className="cb-empty-icon">⚠️</div>
          <div className="cb-empty-title">Something went wrong</div>
          <p style={{ color: 'var(--cb-text-muted)', fontSize: '0.85rem' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            className="cb-btn-primary"
            style={{ width: 'auto', padding: '8px 20px' }}
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
