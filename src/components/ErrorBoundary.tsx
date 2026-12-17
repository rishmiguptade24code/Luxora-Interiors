import React from 'react';
import { Link } from 'react-router-dom';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected rendering issue occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('LUXORA ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07130D] text-[#F3EBDD] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-[#C99A42]/30 bg-[#10251A] p-8 rounded-lg text-center">
            <p className="text-xs tracking-[0.22em] uppercase text-[#C99A42] mb-2">LUXORA INTERIORS</p>
            <h1 className="font-serif-display text-3xl text-[#F3EBDD] mb-3">Something paused unexpectedly</h1>
            <p className="text-sm text-[#BDB8AA] mb-6">
              {this.state.message.startsWith('{')
                ? 'A database permission or session refresh is required to view this record.'
                : this.state.message}
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => window.location.reload()}
                className="btn-gold-gradient px-5 py-2.5 rounded text-sm font-semibold"
              >
                Reload Page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-5 py-2.5 rounded text-sm border border-[#C99A42]/40 text-[#E8C77E] hover:bg-[#C99A42]/10"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
