"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import Photo from "@/app/components/shared/Photo";
import SiteShell from "@/app/components/layout/SiteShell";

export default function GalleryDetailPageClient({ album, nav, settings }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const images = album.images || [];

  const openLightbox = useCallback((index) => {
    setLightboxIndex(index);
    document.body.style.overflow = "hidden";
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    document.body.style.overflow = "";
  }, []);

  const nextImage = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % images.length));
  }, [images.length]);

  const prevImage = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + images.length) % images.length));
  }, [images.length]);

  const handleKeyDown = useCallback(
    (e) => {
      if (!lightboxIndex && lightboxIndex !== 0) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    },
    [lightboxIndex, closeLightbox, nextImage, prevImage]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <SiteShell settings={settings} navItems={nav}>
      <article className="gallery-article">
        <header className="article-header">
          <Link href="/gallery" className="back-link">
            ← Back to Gallery
          </Link>
          <h1 className="article-title">{album.title}</h1>
          <p className="article-count">{images.length} photos</p>
        </header>

        {images.length === 0 ? (
          <div className="empty-album">
            <p>This album is empty.</p>
          </div>
        ) : (
          <div className="gallery-grid" role="list">
            {images.map((image, index) => (
              <figure
                key={image.key || index}
                role="listitem"
                className="gallery-item"
                onClick={() => openLightbox(index)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLightbox(index);
                  }
                }}
              >
                <Photo src={image.url} alt={image.caption || album.title} />
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        {lightboxIndex !== null && lightboxIndex !== undefined && (
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Image gallery"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <button className="lightbox-close" onClick={closeLightbox} aria-label="Close">
              ×
            </button>
            <button className="lightbox-prev" onClick={prevImage} aria-label="Previous">
              ‹
            </button>
            <button className="lightbox-next" onClick={nextImage} aria-label="Next">
              ›
            </button>
            <div className="lightbox-content">
              {images[lightboxIndex] && (
                <div className="lightbox-image-wrapper">
                  <Photo
                    src={images[lightboxIndex].url}
                    alt={images[lightboxIndex].caption || album.title}
                    className="lightbox-image"
                  />
                  {images[lightboxIndex].caption && (
                    <div className="lightbox-caption">{images[lightboxIndex].caption}</div>
                  )}
                </div>
              )}
            </div>
            <div className="lightbox-counter">
              {lightboxIndex + 1} / {images.length}
            </div>
          </div>
        )}

        <style jsx>{`
          .gallery-article {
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
            margin: 0 0 8px;
            font-size: clamp(28px, 5vw, 42px);
            line-height: 1.2;
            font-weight: 700;
            color: var(--ink);
          }
          .article-count {
            margin: 0;
            color: var(--muted-ink);
            font-size: 16px;
          }
          .empty-album {
            text-align: center;
            padding: 60px 20px;
            color: var(--muted-ink);
          }
          .gallery-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 16px;
          }
          .gallery-item {
            margin: 0;
            border-radius: 8px;
            overflow: hidden;
            background: var(--muted);
            cursor: zoom-in;
            transition: transform 0.2s ease;
          }
          .gallery-item:hover {
            transform: scale(1.02);
          }
          .gallery-item:focus {
            outline: 2px solid var(--primary);
            outline-offset: 2px;
          }
          .gallery-item img {
            width: 100%;
            height: 200px;
            object-fit: cover;
            display: block;
          }
          .gallery-item figcaption {
            padding: 8px 12px;
            font-size: 13px;
            color: var(--muted-ink);
            text-align: center;
            background: var(--card);
            border-top: 1px solid var(--border);
          }
          .lightbox {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.95);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.2s ease;
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .lightbox-close {
            position: absolute;
            top: 24px;
            right: 24px;
            width: 48px;
            height: 48px;
            border: none;
            background: rgba(255,255,255,0.1);
            color: white;
            border-radius: 50%;
            font-size: 28px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.2s;
            z-index: 10;
          }
          .lightbox-close:hover {
            background: rgba(255,255,255,0.2);
          }
          .lightbox-prev,
          .lightbox-next {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            width: 60px;
            height: 60px;
            border: none;
            background: rgba(255,255,255,0.1);
            color: white;
            border-radius: 50%;
            font-size: 28px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.2s;
            z-index: 10;
          }
          .lightbox-prev:hover,
          .lightbox-next:hover {
            background: rgba(255,255,255,0.2);
          }
          .lightbox-prev { left: 24px; }
          .lightbox-next { right: 24px; }
          .lightbox-content {
            max-width: 90vw;
            max-height: 80vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .lightbox-image-wrapper {
            max-width: 100%;
            max-height: 80vh;
            text-align: center;
          }
          .lightbox-image {
            max-width: 100%;
            max-height: 80vh;
            height: auto;
            border-radius: 4px;
          }
          .lightbox-caption {
            margin-top: 16px;
            color: rgba(255,255,255,0.8);
            font-size: 16px;
            text-align: center;
          }
          .lightbox-counter {
            position: absolute;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            color: rgba(255,255,255,0.6);
            font-size: 14px;
          }
          @media (max-width: 768px) {
            .gallery-article {
              padding: 24px 16px 60px;
            }
            .article-title {
              font-size: 28px;
            }
            .gallery-grid {
              grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
              gap: 12px;
            }
            .gallery-item img {
              height: 150px;
            }
            .lightbox-prev,
            .lightbox-next {
              width: 44px;
              height: 44px;
              font-size: 24px;
            }
            .lightbox-prev { left: 12px; }
            .lightbox-next { right: 12px; }
            .lightbox-close {
              top: 12px;
              right: 12px;
              width: 40px;
              height: 40px;
            }
          }
        `}</style>
      </article>
    </SiteShell>
  );
}