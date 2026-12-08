"use client";

import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function GalleryPageClient({ albums, pagination, nav, settings }) {
  return (
    <SiteShell settings={settings} navItems={nav}>
      <section className="gallery-hero">
        <div className="wrap">
          <h1>Gallery</h1>
          <p className="sub">Photo albums from alumni events, reunions, and campus memories.</p>
        </div>
      </section>

      <section className="gallery-grid-section">
        <div className="wrap">
          {albums.length === 0 ? (
            <div className="empty-state">
              <p>No albums found.</p>
            </div>
          ) : (
            <div className="gallery-grid" role="list">
              {albums.map((album) => (
                <Link key={album._id} href={`/gallery/${album.slug}`} className="album-card">
                  <div className="album-cover">
                    {album.coverUrl && <Photo src={album.coverUrl} alt={album.title} />}
                    <div className="album-overlay">
                      <span className="image-count">{album.images?.length || 0} photos</span>
                    </div>
                  </div>
                  <div className="album-info">
                    <h2 className="album-title">{album.title}</h2>
                    <p className="album-count">{album.images?.length || 0} photos</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              {pagination.page > 1 && (
                <Link href={`/gallery?page=${pagination.page - 1}`} className="page-link">
                  Previous
                </Link>
              )}
              <span className="page-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              {pagination.page < pagination.totalPages && (
                <Link href={`/gallery?page=${pagination.page + 1}`} className="page-link">
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      <style jsx>{`
        .gallery-hero {
          padding: 60px 0 40px;
          background: var(--bg);
        }
        .wrap {
          max-width: var(--max);
          margin: 0 auto;
          padding: 0 24px;
        }
        .gallery-hero h1 {
          margin: 0 0 8px;
          font-size: clamp(32px, 5vw, 48px);
          font-weight: 700;
          color: var(--ink);
        }
        .sub {
          margin: 0;
          color: var(--muted-ink);
          font-size: 1.1rem;
        }
        .gallery-grid-section {
          padding: 40px 0 80px;
        }
        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 24px;
        }
        .album-card {
          text-decoration: none;
          color: inherit;
          background: var(--card);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--border);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .album-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.1);
        }
        .album-cover {
          aspect-ratio: 4/3;
          overflow: hidden;
          position: relative;
          background: var(--muted);
        }
        .album-cover img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .album-card:hover .album-cover img {
          transform: scale(1.05);
        }
        .album-overlay {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }
        .album-info {
          padding: 16px;
        }
        .album-title {
          margin: 0 0 4px;
          font-size: 18px;
          font-weight: 600;
          color: var(--ink);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .album-count {
          margin: 0;
          font-size: 13px;
          color: var(--muted-ink);
        }
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: var(--muted-ink);
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 40px;
          padding: 20px 0;
        }
        .page-link {
          padding: 10px 20px;
          background: var(--primary);
          color: white;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 500;
          transition: opacity 0.2s;
        }
        .page-link:hover {
          opacity: 0.9;
        }
        .page-info {
          color: var(--muted-ink);
          font-size: 14px;
        }
        @media (max-width: 768px) {
          .gallery-grid {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          }
        }
      `}</style>
    </SiteShell>
  );
}