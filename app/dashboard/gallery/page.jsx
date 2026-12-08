"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Photo from "../../components/shared/Photo";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function DashboardGalleryPage() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });

  const fetchAlbums = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      const res = await fetch(`/api/gallery?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setAlbums(data.albums || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load albums");
      }
    } catch (err) {
      setError("Failed to load albums");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, [pagination.page]);

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  if (loading && albums.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Gallery" subtitle="Photo albums from alumni events" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader title="Gallery" subtitle="Photo albums from alumni events and reunions" />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        {albums.length === 0 ? (
          <div className="shell-empty" style={{ padding: "60px 20px" }}>
            <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <h3 className="shell-empty-title">No Albums</h3>
            <p className="shell-empty-text">No published photo albums found.</p>
          </div>
        ) : (
          <div className="albums-grid">
            {albums.map((album) => (
              <Link key={album._id} href={`/gallery/${album.slug}`} className="album-card">
                <div className="album-cover">
                  {album.coverUrl && <Photo src={album.coverUrl} alt={album.title} />}
                  <div className="album-overlay">
                    <span className="image-count">{album.images?.length || 0} photos</span>
                  </div>
                </div>
                <div className="album-info">
                  <h3 className="album-title">{album.title}</h3>
                  <p className="album-count">{album.images?.length || 0} photos</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <PillButton
              variant="gray"
              size="sm"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              icon={<ChevronLeft width="14" height="14" strokeWidth={2} />}
            >
              Previous
            </PillButton>
            <span className="pagination-info">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <PillButton
              variant="gray"
              size="sm"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              icon={<ChevronRight width="14" height="14" strokeWidth={2} />}
            >
              Next
            </PillButton>
          </div>
        )}
      </Card>

      <style jsx>{`
        .shell-container {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .skeleton {
          background: linear-gradient(90deg, var(--shell-muted) 25%, var(--shell-border) 50%, var(--shell-muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .albums-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
        }
        .album-card {
          text-decoration: none;
          color: inherit;
          background: var(--shell-card);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--shell-border);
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
          background: var(--shell-muted);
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
          font-size: 16px;
          font-weight: 600;
          color: var(--shell-ink);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .album-count {
          margin: 0;
          font-size: 13px;
          color: var(--shell-muted);
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid var(--shell-border);
        }
        .pagination-info {
          color: var(--shell-muted);
          font-size: 14px;
        }
        @media (max-width: 768px) {
          .albums-grid {
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          }
        }
      `}</style>
    </div>
  );
}