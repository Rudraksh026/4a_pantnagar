"use client";

import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

function VideoDetailPageClient({ video, allVideos, nav, settings }) {
  const formatShortDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getEmbedUrl = (youtubeId) => {
    if (!youtubeId) return null;
    return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`;
  };

  const getThumbnail = (youtubeId) => {
    if (!youtubeId) return null;
    return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
  };

  return (
    <SiteShell settings={settings} navItems={nav}>
      <article className="video-article">
        <header className="article-header">
          <Link href="/videos" className="back-link">
            ← Back to Videos
          </Link>
          <h1 className="article-title">{video.title}</h1>
        </header>

        <div className="video-player-wrapper">
          {video.youtubeId && (
            <iframe
              src={getEmbedUrl(video.youtubeId)}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>

        {video.description && (
          <div className="video-description" dangerouslySetInnerHTML={{ __html: video.description }} />
        )}

        {allVideos.length > 1 && (
          <aside className="related-videos">
            <h2>More Videos</h2>
            <div className="related-grid">
              {allVideos
                .filter((v) => v._id.toString() !== video._id.toString())
                .slice(0, 4)
                .map((item) => (
                  <Link key={item._id} href={`/videos/${item.slug}`} className="related-card">
                    {item.youtubeId && (
                      <Photo src={getThumbnail(item.youtubeId)} alt={item.title} className="related-image" />
                    )}
                    <div className="related-info">
                      <time className="related-date">{formatShortDate(item.createdAt)}</time>
                      <h3 className="related-title">{item.title}</h3>
                    </div>
                  </Link>
                ))}
            </div>
            <Link href="/videos" className="view-all">
              View all videos
            </Link>
          </aside>
        )}

        <style jsx>{`
          .video-article {
            max-width: var(--max);
            margin: 0 auto;
            padding: 40px 24px 80px;
          }
          .article-header {
            margin-bottom: 32px;
            padding-bottom: 24px;
            border-bottom: 1px solid var(--border);
          }
          .back-link {
            display: inline-block;
            margin-bottom: 16px;
            color: var(--muted-ink);
            text-decoration: none;
            font-size: 14px;
            font-weight: 500;
            transition: color 0.2s;
          }
          .back-link:hover {
            color: var(--primary);
          }
          .article-title {
            margin: 0;
            font-size: clamp(28px, 5vw, 42px);
            line-height: 1.2;
            font-weight: 700;
            color: var(--ink);
          }
          .video-player-wrapper {
            aspect-ratio: 16/9;
            width: 100%;
            max-width: 900px;
            margin: 0 auto 40px;
            border-radius: 12px;
            overflow: hidden;
            background: #000;
          }
          .video-player-wrapper iframe {
            width: 100%;
            height: 100%;
            border: none;
          }
          .video-description {
            line-height: 1.8;
            color: var(--ink);
            font-size: 1.05rem;
            max-width: 900px;
            margin: 0 auto 40px;
          }
          .video-description h1,
          .video-description h2,
          .video-description h3,
          .video-description h4 {
            color: var(--ink);
            margin-top: 2.5rem;
            margin-bottom: 1rem;
          }
          .video-description p { margin-bottom: 1.5rem; }
          .video-description ul,
          .video-description ol { margin-bottom: 1.5rem; padding-left: 2rem; }
          .video-description li { margin-bottom: 0.5rem; }
          .video-description blockquote {
            border-left: 4px solid var(--primary);
            padding-left: 1.5rem;
            margin: 2rem 0;
            color: var(--muted-ink);
            font-style: italic;
          }
          .video-description a { color: var(--primary); text-decoration: underline; }
          .video-description img { max-width: 100%; height: auto; border-radius: 8px; margin: 1.5rem 0; }
          .related-videos {
            margin-top: 60px;
            padding-top: 40px;
            border-top: 1px solid var(--border);
          }
          .related-videos h2 {
            margin: 0 0 24px;
            font-size: 24px;
            font-weight: 600;
            color: var(--ink);
          }
          .related-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 16px;
          }
          .related-card {
            display: flex;
            gap: 12px;
            text-decoration: none;
            color: inherit;
            padding: 12px;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 8px;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
          }
          .related-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          }
          .related-image {
            width: 120px;
            height: 68px;
            object-fit: cover;
            border-radius: 6px;
            flex-shrink: 0;
          }
          .related-info {
            flex: 1;
            min-width: 0;
          }
          .related-date {
            display: block;
            font-size: 12px;
            color: var(--muted-ink);
            margin-bottom: 4px;
          }
          .related-title {
            margin: 0;
            font-size: 14px;
            line-height: 1.4;
            font-weight: 600;
            color: var(--ink);
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          .view-all {
            display: inline-block;
            margin-top: 20px;
            color: var(--primary);
            font-weight: 600;
            text-decoration: none;
          }
          .view-all:hover { text-decoration: underline; }
          @media (max-width: 768px) {
            .video-article {
              padding: 24px 16px 60px;
            }
            .article-title {
              font-size: 28px;
            }
            .related-grid {
              grid-template-columns: 1fr;
            }
            .video-player-wrapper {
              border-radius: 8px;
            }
          }
        `}</style>
      </article>
    </SiteShell>
  );
}

export default VideoDetailPageClient;