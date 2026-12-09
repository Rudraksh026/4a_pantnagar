"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Home } from "lucide-react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="error-container">
      <div className="error-card">
        <div className="error-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h1>Something went wrong</h1>
        <p>We encountered an unexpected error. Please try again.</p>
        <div className="error-actions">
          <button onClick={() => reset()} className="btn-primary">
            <RefreshCw width="18" height="18" strokeWidth={2} />
            Try Again
          </button>
          <Link href="/" className="btn-secondary">
            <Home width="18" height="18" strokeWidth={2} />
            Go Home
          </Link>
        </div>
        {process.env.NODE_ENV === "development" && (
          <details className="error-details">
            <summary>Error Details (Development)</summary>
            <pre>{error?.message || "Unknown error"}</pre>
            {error?.stack && <pre>{error.stack}</pre>}
          </details>
        )}
      </div>
      <style jsx>{`
        .error-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: var(--shell-bg);
        }
        .error-card {
          background: var(--shell-card);
          border: 1px solid var(--shell-border);
          border-radius: 16px;
          padding: 48px 32px;
          max-width: 480px;
          width: 100%;
          text-align: center;
        }
        .error-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 24px;
          background: #fef2f2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ef4444;
        }
        .error-icon svg {
          width: 32px;
          height: 32px;
        }
        h1 {
          margin: 0 0 12px;
          font-size: 24px;
          font-weight: 700;
          color: var(--shell-ink);
        }
        p {
          margin: 0 0 32px;
          color: var(--shell-muted);
          font-size: 16px;
          line-height: 1.5;
        }
        .error-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .btn-primary, .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .btn-primary {
          background: var(--shell-primary);
          color: white;
        }
        .btn-primary:hover {
          filter: brightness(0.95);
        }
        .btn-secondary {
          background: var(--shell-bg);
          color: var(--shell-ink);
          border: 1px solid var(--shell-border);
        }
        .btn-secondary:hover {
          background: var(--shell-muted);
        }
        .error-details {
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid var(--shell-border);
          text-align: left;
        }
        .error-details summary {
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          color: var(--shell-muted);
          margin-bottom: 12px;
        }
        .error-details pre {
          background: #1e1e1e;
          color: #d4d4d4;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 12px;
          line-height: 1.5;
          max-height: 300px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}