"use client";

import { useEffect } from "react";
import { RefreshCw, Home } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Error - 4A Pantnagar</title>
        <style jsx>{`
          * { box-sizing: border-box; }
          body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8f9fa; }
        `}</style>
      </head>
      <body>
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
            <p>A critical error occurred. The application needs to be reloaded.</p>
            <div className="error-actions">
              <button onClick={() => reset()} className="btn-primary">
                <RefreshCw width="18" height="18" strokeWidth={2} />
                Reload Application
              </button>
              <a href="/" className="btn-secondary">
                <Home width="18" height="18" strokeWidth={2} />
                Go Home
              </a>
            </div>
          </div>
          <style jsx>{`
            .error-container {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 24px;
              background: #f8f9fa;
            }
            .error-card {
              background: white;
              border: 1px solid #e5e7eb;
              border-radius: 16px;
              padding: 48px 32px;
              max-width: 480px;
              width: 100%;
              text-align: center;
              box-shadow: 0 4px 24px rgba(0,0,0,0.08);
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
              color: #111827;
            }
            p {
              margin: 0 0 32px;
              color: #6b7280;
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
              background: #2563eb;
              color: white;
            }
            .btn-primary:hover {
              background: #1d4ed8;
            }
            .btn-secondary {
              background: #f9fafb;
              color: #374151;
              border: 1px solid #e5e7eb;
            }
            .btn-secondary:hover {
              background: #f3f4f6;
            }
          `}</style>
        </div>
      </body>
    </html>
  );
}