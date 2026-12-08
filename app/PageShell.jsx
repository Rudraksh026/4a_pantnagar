"use client";

import { useEffect } from "react";
import SiteShell from "./components/layout/SiteShell";

export default function PageShell({ page, nav = [], settings = {} }) {
  useEffect(() => {
    document.title = page.seoTitle || page.title || "4A Pantnagar";
  }, [page]);

  return (
    <SiteShell settings={settings} navItems={nav}>
      <article className="page-content">
        <header className="page-header">
          <h1>{page.title}</h1>
        </header>
        <div
          className="page-body"
          dangerouslySetInnerHTML={{ __html: page.content || "" }}
        />
      </article>
      <style jsx>{`
        .page-content {
          max-width: var(--max);
          margin: 0 auto;
          padding: 40px 24px;
        }
        .page-header {
          margin-bottom: 32px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border);
        }
        .page-header h1 {
          margin: 0;
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 700;
          color: var(--ink);
        }
        .page-body {
          line-height: 1.8;
          color: var(--ink);
        }
        .page-body h1,
        .page-body h2,
        .page-body h3,
        .page-body h4 {
          color: var(--ink);
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        .page-body h1 { font-size: 2.5rem; }
        .page-body h2 { font-size: 2rem; }
        .page-body h3 { font-size: 1.5rem; }
        .page-body h4 { font-size: 1.25rem; }
        .page-body p { margin-bottom: 1.5rem; }
        .page-body ul,
        .page-body ol {
          margin-bottom: 1.5rem;
          padding-left: 2rem;
        }
        .page-body li { margin-bottom: 0.5rem; }
        .page-body blockquote {
          border-left: 4px solid var(--g);
          padding-left: 1.5rem;
          margin: 2rem 0;
          color: var(--muted-ink);
          font-style: italic;
        }
        .page-body code {
          background: var(--s);
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
          font-size: 0.9em;
        }
        .page-body pre {
          background: #1e1e1e;
          color: #d4d4d4;
          padding: 1.5rem;
          border-radius: 8px;
          overflow-x: auto;
          margin: 1.5rem 0;
        }
        .page-body pre code { background: none; padding: 0; color: inherit; }
        .page-body a { color: var(--g); text-decoration: underline; }
        .page-body img { max-width: 100%; height: auto; border-radius: 8px; margin: 1.5rem 0; }
        .page-body table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; }
        .page-body th,
        .page-body td { padding: 0.75rem; border: 1px solid var(--border); text-align: left; }
        .page-body th { background: var(--s); font-weight: 600; }
        .page-body hr { border: none; border-top: 1px solid var(--border); margin: 2rem 0; }
      `}</style>
    </SiteShell>
  );
}