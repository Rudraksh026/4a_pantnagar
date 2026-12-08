"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../../../components/dashboard/Card";
import { ChevronLeft } from "lucide-react";
import "../../../../components/dashboard/shell.css";

export default function EditVideoPage() {
  const router = useRouter();
  const params = useParams();
  const videoId = params.id;

  const [formData, setFormData] = useState({
    title: "",
    youtubeUrl: "",
    description: "",
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchVideo() {
      try {
        const res = await fetch(`/api/admin/videos/${videoId}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setFormData({
            title: data.video.title || "",
            youtubeUrl: data.video.youtubeUrl || "",
            description: data.video.description || "",
            isPublished: data.video.isPublished || false,
          });
        } else {
          setError(data.error || "Failed to load video");
        }
      } catch (err) {
        setError("Failed to load video");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchVideo();
  }, [videoId]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.youtubeUrl.trim()) newErrors.youtubeUrl = "YouTube URL is required";
    else if (!/^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/.test(formData.youtubeUrl)) {
      newErrors.youtubeUrl = "Invalid YouTube URL. Use formats like: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID";
    }
    if (formData.description && formData.description.length > 2000) {
      newErrors.description = "Description must be 2000 characters or less";
    }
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
      };

      const res = await fetch(`/api/admin/videos/${videoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/videos");
        router.refresh();
      } else {
        setError(data.error || "Failed to update video");
      }
    } catch (err) {
      setError("Failed to update video");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-video-form">
        <PageHeader
          title="Edit Video"
          subtitle="Update video details"
        >
          <Link href="/admin/videos">
            <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
              Back
            </PillButton>
          </Link>
        </PageHeader>
        <Card>
          <div className="video-form">
            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="title">Title *</label>
                <div className="skeleton" style={{ width: "100%", height: "40px" }} />
              </div>
              <div className="form-group full-width">
                <label htmlFor="youtubeUrl">YouTube URL *</label>
                <div className="skeleton" style={{ width: "100%", height: "40px" }} />
              </div>
              <div className="form-group full-width">
                <label htmlFor="description">Description</label>
                <div className="skeleton" style={{ width: "100%", height: "100px" }} />
              </div>
            </div>
          </div>
        </Card>

        <style jsx>{`
          .admin-video-form {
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
        `}</style>
      </div>
    );
  }

  return (
    <div className="admin-video-form">
      <PageHeader
        title="Edit Video"
        subtitle="Update video details"
      >
        <Link href="/admin/videos">
          <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
            Back
          </PillButton>
        </Link>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      <Card>
        <form onSubmit={handleSubmit} className="video-form">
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

            <div className="form-group full-width">
              <label htmlFor="youtubeUrl">YouTube URL *</label>
              <input
                type="url"
                id="youtubeUrl"
                value={formData.youtubeUrl}
                onChange={(e) => handleChange("youtubeUrl", e.target.value)}
                required
                placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
                className={`shell-input ${errors.youtubeUrl ? "error" : ""}`}
              />
              {errors.youtubeUrl && <span className="error-message">{errors.youtubeUrl}</span>}
              <p className="field-hint">Supported: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID</p>
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={4}
                maxLength={2000}
                className="shell-textarea"
              />
              <p className="field-hint">Optional description (max 2000 characters)</p>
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
            <Link href="/admin/videos">
              <PillButton variant="gray">Cancel</PillButton>
            </Link>
            <PillButton variant="blue" type="submit" disabled={submitting} loading={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </PillButton>
          </div>
        </form>
      </Card>

      <style jsx>{`
        .admin-video-form {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .video-form {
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