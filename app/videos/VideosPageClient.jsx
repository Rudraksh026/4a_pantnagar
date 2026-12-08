"use client";

import { useState } from "react";
import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function VideosPageClient({ videos, pagination, nav, settings }) {
  const [playingIndex, setPlayingIndex] = useState(null);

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

  const handleStop = () => {
    setPlayingIndex(null);
  };

  return (
    <SiteShell settings={settings} navItems={nav}>
      <section className="videos-hero">
        <div className="wrap">
          <h1>Videos</h1>
          <p className="sub">Video content from alumni events, talks, and presentations.</p>
        </div>
      </section>

      <section className="videos-grid-section">
        <div className="wrap">
          {videos.length === 0 ? (
            <div className="empty-state">
              <p>No videos found.</p>
            </div>
          ) : (
            <div className="videos-grid" role="list">
              {videos.map((video, index) => (
                <article key={video._id} role="listitem" className="video-card">
                  <div className="video-thumbnail">
                    {playingIndex === index ? (
                      <iframe
                        className="video-player"
                        src={getEmbedUrl(video.youtubeId)}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        onLoad={() => {}}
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
                    <h2 className="video-title">{video.title}</h2>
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
            <nav className="pagination" aria-label="Pagination">
              {pagination.page > 1 && (
                <Link href={`/videos?page=${pagination.page - 1}`} className="page-link">
                  Previous
                </Link>
              )}
              <span className="page-info">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              {pagination.page < pagination.totalPages && (
                <Link href={`/videos?page=${pagination.page + 1}`} className="page-link">
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      <style jsx>{`
        .videos-hero {
          padding: 60px 0 40px;
          background: var(--bg);
        }
        .wrap {
          max-width: var(--max);
          margin: 0 auto;
          padding: 0 24px;
        }
        .videos-hero h1 {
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
        .videos-grid-section {
          padding: 40px 0 80px;
        }
        .videos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 24px;
        }
        .video-card {
          background: var(--card);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--border);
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
          transition: transform 0.3s ease;
        }
        .video-card:hover .video-thumbnail img {
          transform: scale(1.05);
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
          color: var(--ink);
        }
        .video-description {
          margin: 0 0 16px;
          color: var(--muted-ink);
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
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          transition: opacity 0.2s;
        }
        .watch-link:hover {
          opacity: 0.8;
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
          .videos-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </SiteShell>
  );
}