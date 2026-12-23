import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React ErrorBoundary caught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-24 bg-rose-50 border border-rose-200 rounded-2xl text-center my-20">
          <div className="w-48 h-48 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-12 text-rose-600">
            <AlertTriangle size={24} />
          </div>
          <h4 className="text-base font-bold text-slate-900 mb-6">
            {this.props.fallbackTitle || "Documents couldn't be loaded"}
          </h4>
          <p className="text-xs text-slate-600 max-w-400 mx-auto mb-16 leading-relaxed">
            {this.props.fallbackMessage || "Something went wrong while loading this registration step. Please try refreshing or retrying."}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-6 px-16 py-8 bg-purple-900 text-white text-xs font-bold rounded-xl hover:bg-purple-800 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Retry Loading Step
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
