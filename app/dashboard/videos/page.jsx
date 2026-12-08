"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Photo from "../../components/shared/Photo";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function DashboardVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [playingIndex, setPlayingIndex] = useState(null);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      const res = await fetch(`/api/videos?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setVideos(data.videos || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.totalPages || 0,
        }));
      } else {
        setError(data.error || "Failed to load videos");
      }
    } catch (err) {
      setError("Failed to load videos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [pagination.page]);

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const getThumbnail = (youtubeId) => {
    if (!youtubeId) return null;
    return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
  };

  const getEmbedUrl = (youtubeId) => {
    if (!youtubeId) return null;
    return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
  };

  const handlePlay = (index) => {
    setPlayingIndex(index);
  };

  if (loading && videos.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Videos" subtitle="Video content from alumni events" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader title="Videos" subtitle="Video content from alumni events and talks" />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        {videos.length === 0 ? (
          <div className="shell-empty" style={{ padding: "60px 20px" }}>
            <svg className="shell-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
            <h3 className="shell-empty-title">No Videos</h3>
            <p className="shell-empty-text">No published videos found.</p>
          </div>
        ) : (
          <div className="videos-grid">
            {videos.map((video, index) => (
              <article key={video._id} className="video-card">
                <div className="video-thumbnail">
                  {playingIndex === index ? (
                    <iframe
                      className="video-player"
                      src={getEmbedUrl(video.youtubeId)}
                      title={video.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      {video.youtubeId && (
                        <Photo src={getThumbnail(video.youtubeId)} alt={video.title} />
                      )}
                      <button
                        className="play-button"
                        onClick={() => handlePlay(index)}
                        aria-label={`Play ${video.title}`}
                      >
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
                <div className="video-content">
                  <h3 className="video-title">{video.title}</h3>
                  {video.description && <p className="video-description">{video.description}</p>}
                  <Link href={`/videos/${video.slug}`} className="watch-link">
                    Watch on YouTube
                  </Link>
                </div>
              </article>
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
        .videos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 24px;
        }
        .video-card {
          background: var(--shell-card);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--shell-border);
        }
        .video-thumbnail {
          aspect-ratio: 16/9;
          position: relative;
          background: #000;
          overflow: hidden;
        }
        .video-thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .play-button {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 72px;
          height: 72px;
          border: none;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.9);
          color: #ff0000;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          transition: transform 0.2s, background 0.2s;
        }
        .play-button:hover {
          transform: translate(-50%, -50%) scale(1.1);
          background: white;
        }
        .play-button svg {
          margin-left: 4px;
        }
        .video-player {
          width: 100%;
          height: 100%;
          border: none;
        }
        .video-content {
          padding: 20px;
        }
        .video-title {
          margin: 0 0 8px;
          font-size: 18px;
          line-height: 1.3;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .video-description {
          margin: 0 0 16px;
          color: var(--shell-muted);
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .watch-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--shell-primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
        }
        .watch-link:hover {
          opacity: 0.8;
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
          .videos-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}