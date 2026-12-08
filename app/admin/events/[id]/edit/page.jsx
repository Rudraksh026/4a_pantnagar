"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../../../components/dashboard/Card";
import { ChevronLeft } from "lucide-react";
import "../../../../components/dashboard/shell.css";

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
        const res = await fetch(`/api/admin/events/${eventId}`, { credentials: "include" });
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
        credentials: "include",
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
        <PageHeader
          title="Edit Event"
          subtitle="Update event details"
        >
          <Link href="/admin/events">
            <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
              Back
            </PillButton>
          </Link>
        </PageHeader>
        <Card>
          <div className="event-form loading">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="form-group skeleton"></div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-event-form">
        <PageHeader
          title="Edit Event"
          subtitle="Update event details"
        >
          <Link href="/admin/events">
            <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
              Back
            </PillButton>
          </Link>
        </PageHeader>
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-event-form">
      <PageHeader
        title="Edit Event"
        subtitle="Update event details"
      >
        <Link href="/admin/events">
          <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
            Back
          </PillButton>
        </Link>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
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
              <label htmlFor="startDate">Start Date & Time *</label>
              <input
                type="datetime-local"
                id="startDate"
                value={formData.startDate}
                onChange={(e) => handleChange("startDate", e.target.value)}
                required
                className={`shell-input ${errors.startDate ? "error" : ""}`}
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
                className="shell-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="venue">Venue</label>
              <input
                type="text"
                id="venue"
                value={formData.venue}
                onChange={(e) => handleChange("venue", e.target.value)}
                className="shell-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="coverUrl">Cover Image URL</label>
              <input
                type="url"
                id="coverUrl"
                value={formData.coverUrl}
                onChange={(e) => handleChange("coverUrl", e.target.value)}
                className={`shell-input ${errors.coverUrl ? "error" : ""}`}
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
                className={`shell-input ${errors.registrationUrl ? "error" : ""}`}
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
                className="shell-textarea"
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
            <Link href="/admin/events">
              <PillButton variant="gray">Cancel</PillButton>
            </Link>
            <PillButton variant="blue" type="submit" disabled={submitting} loading={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </PillButton>
          </div>
        </form>
      </Card>

      <style jsx>{`
        .admin-event-form {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .event-form {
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
        .shell-textarea.error {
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
        .skeleton {
          background: linear-gradient(90deg, var(--shell-muted) 25%, var(--shell-border) 50%, var(--shell-muted) 75%);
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