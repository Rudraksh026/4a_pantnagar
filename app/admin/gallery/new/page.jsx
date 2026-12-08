"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../../components/dashboard/Card";
import { ChevronLeft } from "lucide-react";
import "../../../components/dashboard/shell.css";

export default function NewAlbumPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    eventId: "",
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [events, setEvents] = useState([]);

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    if (field === "title" && !formData.slug) {
      setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
    }
  };

  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await fetch("/api/admin/events?published=true&limit=100", { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Failed to fetch events:", err);
      }
    }
    fetchEvents();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.slug.trim()) newErrors.slug = "Slug is required";
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) newErrors.slug = "Slug can only contain lowercase letters, numbers, and hyphens";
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
        eventId: formData.eventId || undefined,
      };

      const res = await fetch("/api/admin/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push(`/admin/gallery/${data.album._id}/edit`);
        router.refresh();
      } else {
        setError(data.error || "Failed to create album");
        if (data.error?.includes("slug")) setErrors({ slug: data.error });
      }
    } catch (err) {
      setError("Failed to create album");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-album-form">
      <PageHeader
        title="Create Album"
        subtitle="Add a new photo album"
      >
        <Link href="/admin/gallery">
          <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
            Back
          </PillButton>
        </Link>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <form onSubmit={handleSubmit} className="album-form">
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                required
                className={`shell-input ${errors.title ? "error" : ""}`}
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
                className={`shell-input ${errors.slug ? "error" : ""}`}
              />
              {errors.slug && <span className="error-message">{errors.slug}</span>}
              <p className="field-hint">Lowercase letters, numbers, and hyphens only</p>
            </div>

            <div className="form-group">
              <label htmlFor="eventId">Linked Event (optional)</label>
              <select id="eventId" value={formData.eventId} onChange={(e) => handleChange("eventId", e.target.value)} className="shell-select">
                <option value="">None</option>
                {events.map(event => (
                  <option key={event._id} value={event._id}>{event.title} ({new Date(event.startDate).toLocaleDateString()})</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => handleChange("isPublished", e.target.checked)}
                />
                <span>Publish immediately</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <Link href="/admin/gallery">
              <PillButton variant="gray">Cancel</PillButton>
            </Link>
            <PillButton variant="blue" type="submit" disabled={submitting} loading={submitting}>
              {submitting ? "Creating..." : "Create Album"}
            </PillButton>
          </div>
        </form>
      </Card>

      <style jsx>{`
        .admin-album-form {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .album-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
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
          color: var(--shell-ink);
        }
        .shell-input.error,
        .shell-textarea.error,
        .shell-select.error {
          border-color: var(--shell-danger);
        }
        .field-hint {
          margin: 4px 0 0;
          font-size: 12px;
          color: var(--shell-muted);
        }
        .error-message {
          display: block;
          margin-top: 4px;
          font-size: 12px;
          color: var(--shell-danger);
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
          color: var(--shell-ink);
        }
        .checkbox-label input {
          width: 18px;
          height: 18px;
          accent-color: var(--shell-primary);
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 8px;
          padding-top: 16px;
          border-top: 1px solid var(--shell-border);
        }
      `}</style>
    </div>
  );
}