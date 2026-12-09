"use client";

export default function Loading() {
  return (
    <div className="loading-shell">
      <header className="loading-header">
        <div className="skeleton logo" />
        <div className="skeleton nav" />
      </header>
      <main>
        <section className="loading-hero">
          <div className="skeleton hero-text" />
          <div className="skeleton hero-image" />
        </section>
        <section className="loading-section">
          <div className="skeleton section-title" />
          <div className="skeleton section-subtitle" />
          <div className="skeleton-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton card">
                <div className="skeleton card-image" />
                <div className="skeleton card-title" />
                <div className="skeleton card-text" />
                <div className="skeleton card-text short" />
              </div>
            ))}
          </div>
        </section>
        <section className="loading-section">
          <div className="skeleton section-title" />
          <div className="skeleton section-subtitle" />
          <div className="skeleton-list">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton list-item">
                <div className="skeleton item-date" />
                <div className="skeleton item-title" />
              </div>
            ))}
          </div>
        </section>
        <section className="loading-section">
          <div className="skeleton section-title" />
          <div className="skeleton section-subtitle" />
          <div className="skeleton-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton profile-card">
                <div className="skeleton avatar" />
                <div className="skeleton card-title" />
                <div className="skeleton card-text short" />
              </div>
            ))}
          </div>
        </section>
        <section className="loading-section">
          <div className="skeleton section-title" />
          <div className="skeleton section-subtitle" />
          <div className="skeleton-strip">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton gallery-item">
                <div className="skeleton gallery-image" />
                <div className="skeleton card-text short" />
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="loading-footer">
        <div className="skeleton footer-text" />
      </footer>

      <style jsx>{`
        .loading-shell {
          min-height: 100vh;
          background: var(--bg);
          color: var(--ink);
        }
        .loading-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          border-bottom: 1px solid var(--border);
        }
        .skeleton {
          background: linear-gradient(90deg, var(--muted) 25%, var(--border) 50%, var(--muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        .logo { width: 120px; height: 32px; }
        .nav { width: 300px; height: 20px; }
        .loading-hero {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          padding: 80px 24px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .hero-text { height: 200px; }
        .hero-image { height: 300px; border-radius: 12px; }
        .loading-section {
          padding: 60px 24px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .section-title { width: 200px; height: 32px; margin-bottom: 8px; }
        .section-subtitle { width: 400px; height: 20px; margin-bottom: 32px; }
        .skeleton-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }
        .card { padding: 16px; border-radius: 12px; background: var(--card); }
        .card-image { width: 100%; height: 160px; border-radius: 8px; margin-bottom: 12px; }
        .card-title { width: 60%; height: 20px; margin-bottom: 8px; }
        .card-text { width: 100%; height: 16px; margin-bottom: 6px; }
        .card-text.short { width: 70%; }
        .skeleton-list { display: flex; flex-direction: column; gap: 16px; }
        .list-item {
          display: flex;
          gap: 16px;
          padding: 16px;
          border-radius: 8px;
          background: var(--card);
        }
        .item-date { width: 100px; height: 20px; }
        .item-title { flex: 1; height: 20px; }
        .profile-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 24px;
          border-radius: 12px;
          background: var(--card);
        }
        .avatar { width: 80px; height: 80px; border-radius: 50%; margin-bottom: 16px; }
        .skeleton-strip {
          display: flex;
          gap: 16px;
          overflow-x: auto;
          padding-bottom: 16px;
        }
        .gallery-item {
          flex: 0 0 auto;
          width: 200px;
        }
        .gallery-image { width: 100%; aspect-ratio: 4/3; border-radius: 8px; margin-bottom: 8px; }
        .loading-footer {
          padding: 32px 24px;
          border-top: 1px solid var(--border);
          text-align: center;
        }
        .footer-text { width: 300px; height: 16px; margin: 0 auto; }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @media (max-width: 768px) {
          .loading-hero { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}