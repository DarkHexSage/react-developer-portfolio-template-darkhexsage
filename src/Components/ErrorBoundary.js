import React from "react";
import { Link } from "react-router-dom";

// Keeps one broken page from blanking the whole site. Reset by changing `key`.
class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="max-width pt-24">
        <div className="glass mx-auto max-w-xl rounded-[32px] p-8 text-center">
          <h1 className="heading text-3xl">This page didn't load</h1>
          <p className="mt-3 text-mist">Something went wrong while showing it. Reload the page, or go back home.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              Reload
            </button>
            <Link to="/" className="btn-ghost">
              Go home
            </Link>
          </div>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
