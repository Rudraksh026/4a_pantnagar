"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id;

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    coverUrl: "",
    startDate: "",
    endDate: "",
    venue: "",
    registrationUrl: "",
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchEvent() {
      try {
        const res = await fetch(`/api/admin/events/${eventId}`);
        const data = await res.json();
        if (res.ok && data.event) {
          const event = data.event;
          setFormData({
            title: event.title,
            slug: event.slug,
            description: event.description || "",
            coverUrl: event.coverUrl || "",
            startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : "",
            endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : "",
            venue: event.venue || "",
            registrationUrl: event.registrationUrl || "",
            isPublished: event.isPublished || false,
          });
        } else {
          setError(data.error || "Event not found");
        }
      } catch (err) {
        setError("Failed to load event");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
  }, [eventId]);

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
    if (!formData.startDate) newErrors.startDate = "Start date is required";
    if (formData.coverUrl && !/^https?:\/\//.test(formData.coverUrl)) newErrors.coverUrl = "Must be a valid URL";
    if (formData.registrationUrl && !/^https?:\/\//.test(formData.registrationUrl)) newErrors.registrationUrl = "Must be a valid URL";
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
        startDate: new Date(formData.startDate).toISOString(),
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
        coverUrl: formData.coverUrl || undefined,
        registrationUrl: formData.registrationUrl || undefined,
      };

      const res = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/events");
        router.refresh();
      } else {
        setError(data.error || "Failed to update event");
        if (data.error?.includes("slug")) setErrors({ slug: data.error });
      }
    } catch (err) {
      setError("Failed to update event");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-event-form">
        <div className="page-header">
          <Link href="/admin/events" className="btn btn-secondary">← Back</Link>
          <h1>Edit Event</h1>
        </div>
        <div className="event-form loading">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="form-group skeleton"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-event-form">
        <div className="page-header">
          <Link href="/admin/events" className="btn btn-secondary">← Back</Link>
          <h1>Edit Event</h1>
        </div>
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-event-form">
      <div className="page-header">
        <Link href="/admin/events" className="btn btn-secondary">← Back</Link>
        <h1>Edit Event</h1>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="event-form">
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
            <label htmlFor="startDate">Start Date & Time *</label>
            <input
              type="datetime-local"
              id="startDate"
              value={formData.startDate}
              onChange={(e) => handleChange("startDate", e.target.value)}
              required
              className={errors.startDate ? "error" : ""}
            />
            {errors.startDate && <span className="error-message">{errors.startDate}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="endDate">End Date & Time</label>
            <input
              type="datetime-local"
              id="endDate"
              value={formData.endDate}
              onChange={(e) => handleChange("endDate", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="venue">Venue</label>
            <input
              type="text"
              id="venue"
              value={formData.venue}
              onChange={(e) => handleChange("venue", e.target.value)}
            />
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
            <label htmlFor="registrationUrl">Registration URL</label>
            <input
              type="url"
              id="registrationUrl"
              value={formData.registrationUrl}
              onChange={(e) => handleChange("registrationUrl", e.target.value)}
              className={errors.registrationUrl ? "error" : ""}
            />
            {errors.registrationUrl && <span className="error-message">{errors.registrationUrl}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={8}
            />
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
          <Link href="/admin/events" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .admin-event-form {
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
        .event-form {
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
          min-height: 120px;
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