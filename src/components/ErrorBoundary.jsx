import React, { Component } from "react";
import { FaExclamationTriangle, FaRedo } from "react-icons/fa";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo,
    });

    // Log error to error reporting service
    console.error("Error caught by boundary:", error, errorInfo);

    // You can send error to analytics service here
    // logErrorToService(error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });

    // Try to reload the app
    if (window.location.pathname !== "/") {
      window.location.href = "/";
    } else {
      window.location.reload();
    }
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <FaExclamationTriangle className="h-8 w-8 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-gray-600 mb-6">
                We're sorry for the inconvenience. Please try refreshing the
                page.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Error Details
              </h2>
              <div className="text-left">
                <p className="text-sm font-mono text-red-600 bg-red-50 p-3 rounded-lg overflow-auto">
                  {this.state.error?.toString()}
                </p>

                {process.env.NODE_ENV === "development" &&
                  this.state.errorInfo && (
                    <details className="mt-4">
                      <summary className="text-sm text-gray-700 cursor-pointer hover:text-gray-900">
                        Stack Trace
                      </summary>
                      <pre className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg mt-2 overflow-auto max-h-60">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={this.handleReset}
                className="flex-1 btn-primary flex items-center justify-center space-x-2"
              >
                <FaRedo />
                <span>Refresh App</span>
              </button>
              <button
                onClick={this.handleGoHome}
                className="flex-1 btn-secondary"
              >
                Go to Home
              </button>
            </div>

            <div className="mt-8 text-sm text-gray-500">
              <p>If the problem persists, please contact support.</p>
              <p className="mt-2">Error ID: {Date.now().toString(36)}</p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
