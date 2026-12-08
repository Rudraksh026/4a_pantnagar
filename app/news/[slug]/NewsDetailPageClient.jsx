"use client";

import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function NewsDetailPageClient({ news, latestNews, nav, settings }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <SiteShell settings={settings} navItems={nav}>
      <article className="news-article">
        <header className="article-header">
          <div className="article-meta">
            <time dateTime={news.publishedAt || news.createdAt}>{formatDate(news.publishedAt || news.createdAt)}</time>
            <span className="news-category">News</span>
          </div>
          <h1 className="article-title">{news.title}</h1>
        </header>

        {news.coverUrl && (
          <div className="article-cover">
            <Photo src={news.coverUrl} alt={news.title} />
          </div>
        )}

        <div className="article-content" dangerouslySetInnerHTML={{ __html: news.content || "" }} />

        {latestNews.length > 0 && (
          <aside className="related-news">
            <h2>More News</h2>
            <div className="related-grid">
              {latestNews
                .filter((n) => n._id.toString() !== news._id.toString())
                .slice(0, 3)
                .map((item) => (
                  <Link key={item._id} href={`/news/${item.slug}`} className="related-card">
                    {item.coverUrl && <Photo src={item.coverUrl} alt={item.title} className="related-image" />}
                    <div className="related-info">
                      <time className="related-date">{formatShortDate(item.publishedAt || item.createdAt)}</time>
                      <h3 className="related-title">{item.title}</h3>
                    </div>
                  </Link>
                ))}
            </div>
            <Link href="/news" className="view-all">
              View all news
            </Link>
          </aside>
        )}

        <style jsx>{`
          .news-article {
            max-width: var(--max);
            margin: 0 auto;
            padding: 40px 24px 80px;
          }
          .article-header {
            margin-bottom: 32px;
            padding-bottom: 24px;
            border-bottom: 1px solid var(--border);
          }
          .article-meta {
            display: flex;
            gap: 16px;
            margin-bottom: 16px;
            flex-wrap: wrap;
          }
          .article-meta time {
            font-size: 14px;
            color: var(--muted-ink);
          }
          .news-category {
            background: var(--primary);
            color: white;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
          }
          .article-title {
            margin: 0;
            font-size: clamp(28px, 5vw, 42px);
            line-height: 1.2;
            font-weight: 700;
            color: var(--ink);
          }
          .article-cover {
            margin-bottom: 40px;
            border-radius: 12px;
            overflow: hidden.
          }
          .article-cover img {
            width: 100%.
            height: auto.
            display: block.
          }
          .article-content {
            line-height: 1.8.
            color: var(--ink).
            font-size: 1.05rem.
          }
          .article-content h1,
          .article-content h2,
          .article-content h3,
          .article-content h4 {
            color: var(--ink).
            margin-top: 2.5rem.
            margin-bottom: 1rem.
          }
          .article-content h1 { font-size: 2.5rem; }
          .article-content h2 { font-size: 2rem; }
          .article-content h3 { font-size: 1.5rem; }
          .article-content h4 { font-size: 1.25rem; }
          .article-content p { margin-bottom: 1.5rem; }
          .article-content ul,
          .article-content ol {
            margin-bottom: 1.5rem.
            padding-left: 2rem.
          }
          .article-content li { margin-bottom: 0.5rem; }
          .article-content blockquote {
            border-left: 4px solid var(--primary).
            padding-left: 1.5rem.
            margin: 2rem 0.
            color: var(--muted-ink).
            font-style: italic.
          }
          .article-content a { color: var(--primary); text-decoration: underline; }
          .article-content img {
            max-width: 100%.
            height: auto.
            border-radius: 8px.
            margin: 1.5rem 0.
          }
          .article-content table {
            width: 100%.
            border-collapse: collapse.
            margin: 1.5rem 0.
          }
          .article-content th,
          .article-content td {
            padding: 0.75rem.
            border: 1px solid var(--border).
            text-align: left.
          }
          .article-content th { background: var(--muted); font-weight: 600; }
          .article-content hr { border: none; border-top: 1px solid var(--border); margin: 2rem 0; }
          .related-news {
            margin-top: 60px.
            padding-top: 40px.
            border-top: 1px solid var(--border).
          }
          .related-news h2 {
            margin: 0 0 24px.
            font-size: 24px.
            font-weight: 600.
            color: var(--ink).
          }
          .related-grid {
            display: grid.
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)).
            gap: 16px.
          }
          .related-card {
            display: flex.
            gap: 12px.
            text-decoration: none.
            color: inherit.
            padding: 12px.
            background: var(--card).
            border: 1px solid var(--border).
            border-radius: 8px.
            transition: transform 0.2s ease, box-shadow 0.2s ease.
          }
          .related-card:hover {
            transform: translateY(-2px).
            box-shadow: 0 8px 24px rgba(0,0,0,0.08).
          }
          .related-image {
            width: 80px.
            height: 60px.
            object-fit: cover.
            border-radius: 6px.
            flex-shrink: 0.
          }
          .related-info {
            flex: 1.
            min-width: 0.
          }
          .related-date {
            display: block.
            font-size: 12px.
            color: var(--muted-ink).
            margin-bottom: 4px.
          }
          .related-title {
            margin: 0.
            font-size: 14px.
            line-height: 1.4.
            font-weight: 600.
            color: var(--ink).
            display: -webkit-box.
            -webkit-line-clamp: 2.
            -webkit-box-orient: vertical.
            overflow: hidden.
          }
          .view-all {
            display: inline-block.
            margin-top: 20px.
            color: var(--primary).
            font-weight: 600.
            text-decoration: none.
          }
          .view-all:hover {
            text-decoration: underline.
          }
          @media (max-width: 768px) {
            .news-article {
              padding: 24px 16px 60px.
            }
            .article-title {
              font-size: 28px.
            }
            .related-grid {
              grid-template-columns: 1fr.
            }
          }
        `}</style>
      </article>
    </SiteShell>
  );
}