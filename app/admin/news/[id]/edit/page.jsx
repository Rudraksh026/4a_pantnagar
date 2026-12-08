"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditNewsPage() {
  const params = useParams();
  const router = useRouter();
  const newsId = params.id;

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    summary: "",
    content: "",
    coverUrl: "",
    publishedAt: "",
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchNews() {
      try {
        const res = await fetch(`/api/admin/news/${newsId}`);
        const data = await res.json();
        if (res.ok && data.news) {
          const article = data.news;
          setFormData({
            title: article.title,
            slug: article.slug,
            summary: article.summary || "",
            content: article.content || "",
            coverUrl: article.coverUrl || "",
            publishedAt: article.publishedAt ? new Date(article.publishedAt).toISOString().slice(0, 16) : "",
            isPublished: article.isPublished || false,
          });
        } else {
          setError(data.error || "Article not found");
        }
      } catch (err) {
        setError("Failed to load article");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, [newsId]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.slug.trim()) newErrors.slug = "Slug is required";
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) newErrors.slug = "Slug can only contain lowercase letters, numbers, and hyphens";
    if (formData.coverUrl && !/^https?:\/\//.test(formData.coverUrl)) newErrors.coverUrl = "Must be a valid URL";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        publishedAt: formData.publishedAt ? new Date(formData.publishedAt).toISOString() : (formData.isPublished ? new Date().toISOString() : null),
        coverUrl: formData.coverUrl || undefined,
      };

      const res = await fetch(`/api/admin/news/${newsId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/news");
        router.refresh();
      } else {
        setError(data.error || "Failed to update article");
        if (data.error?.includes("slug")) setErrors({ slug: data.error });
      }
    } catch (err) {
      setError("Failed to update article");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-news-form">
        <div className="page-header">
          <Link href="/admin/news" className="btn btn-secondary">← Back</Link>
          <h1>Edit Article</h1>
        </div>
        <div className="news-form loading">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="form-group skeleton"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-news-form">
        <div className="page-header">
          <Link href="/admin/news" className="btn btn-secondary">← Back</Link>
          <h1>Edit Article</h1>
        </div>
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-news-form">
      <div className="page-header">
        <Link href="/admin/news" className="btn btn-secondary">← Back</Link>
        <h1>Edit Article</h1>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="news-form">
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              required
              className={errors.title ? "error" : ""}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="slug">Slug *</label>
            <input
              type="text"
              id="slug"
              value={formData.slug}
              onChange={(e) => handleChange("slug", e.target.value)}
              required
              pattern="[a-z0-9-]+"
              className={errors.slug ? "error" : ""}
            />
            {errors.slug && <span className="error-message">{errors.slug}</span>}
            <p className="field-hint">Lowercase letters, numbers, and hyphens only</p>
          </div>

          <div className="form-group">
            <label htmlFor="coverUrl">Cover Image URL</label>
            <input
              type="url"
              id="coverUrl"
              value={formData.coverUrl}
              onChange={(e) => handleChange("coverUrl", e.target.value)}
              className={errors.coverUrl ? "error" : ""}
            />
            {errors.coverUrl && <span className="error-message">{errors.coverUrl}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="publishedAt">Published Date & Time</label>
            <input
              type="datetime-local"
              id="publishedAt"
              value={formData.publishedAt}
              onChange={(e) => handleChange("publishedAt", e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="summary">Summary</label>
            <textarea
              id="summary"
              value={formData.summary}
              onChange={(e) => handleChange("summary", e.target.value)}
              rows={3}
              maxLength={500}
            />
            <p className="field-hint">Brief summary for listings (max 500 characters)</p>
          </div>

          <div className="form-group full-width">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              value={formData.content}
              onChange={(e) => handleChange("content", e.target.value)}
              rows={12}
            />
            <p className="field-hint">Full article content (HTML supported)</p>
          </div>

          <div className="form-group full-width checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => handleChange("isPublished", e.target.checked)}
              />
              <span>Published</span>
            </label>
          </div>
        </div>

        <div className="form-actions">
          <Link href="/admin/news" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .admin-news-form {
          max-width: 900px;
        }
        .page-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
        }
        .error-banner {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .news-form {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 16px;
        }
        .form-group.full-width {
          grid-column: 1 / -1;
        }
        .form-group label {
          display: block;
          margin-bottom: 6px;
          font-size: 13px;
          font-weight: 500;
          color: var(--ink);
        }
        .form-group input, .form-group textarea {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--w);
          color: var(--ink);
          font-family: inherit;
        }
        .form-group input.error, .form-group textarea.error {
          border-color: #ef4444;
        }
        .form-group input:focus, .form-group textarea:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15);
        }
        .form-group textarea {
          resize: vertical;
        }
        .field-hint {
          margin: 4px 0 0;
          font-size: 12px;
          color: var(--muted-ink);
        }
        .error-message {
          display: block;
          margin-top: 4px;
          font-size: 12px;
          color: #ef4444;
        }
        .checkbox-group {
          display: flex;
          align-items: flex-start;
        }
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 400;
          color: var(--ink);
        }
        .checkbox-label input {
          width: 18px;
          height: 18px;
          accent-color: var(--primary);
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          text-decoration: none;
        }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-primary { background: var(--primary); color: #fff; }
        .btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
        .btn-secondary { background: var(--muted); color: var(--ink); border: 1px solid var(--border); }
        .btn-secondary:hover { background: var(--border); }
        .skeleton {
          background: linear-gradient(90deg, var(--muted) 25%, var(--border) 50%, var(--muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 8px;
          height: 70px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}