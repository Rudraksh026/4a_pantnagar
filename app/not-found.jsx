"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <Link href="/" className="btn">Go Home</Link>
      </div>

      <style jsx>{`
        .not-found {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: var(--bg);
          color: var(--ink);
        }
        .not-found-content {
          text-align: center;
          max-width: 400px;
        }
        .not-found-content h1 {
          font-size: 96px;
          font-weight: 700;
          color: var(--primary);
          margin: 0 0 16px;
          line-height: 1;
        }
        .not-found-content h2 {
          font-size: 28px;
          font-weight: 600;
          margin: 0 0 12px;
        }
        .not-found-content p {
          color: var(--muted-ink);
          margin: 0 0 32px;
          font-size: 16px;
          line-height: 1.6;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 28px;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          text-decoration: none;
          background: var(--primary);
          color: #fff;
        }
        .btn:hover {
          filter: brightness(1.1);
        }
      `}</style>
    </div>
  );
}