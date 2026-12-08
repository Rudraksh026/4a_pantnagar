"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../../../components/dashboard/Card";
import { ChevronLeft, Image as ImageIcon, Trash2, Edit2, ChevronUp, ChevronDown, X, Loader2 } from "lucide-react";
import "../../../../components/dashboard/shell.css";

export default function EditAlbumPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = params.id;

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    eventId: "",
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [album, setAlbum] = useState(null);
  const [events, setEvents] = useState([]);
  const [uploading, setUploading] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});
  const [deletingImages, setDeletingImages] = useState({});
  const [updatingCaptions, setUpdatingCaptions] = useState({});
  const [reordering, setReordering] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    async function fetchAlbum() {
      try {
        const res = await fetch(`/api/admin/albums/${albumId}`);
        const data = await res.json();
        if (res.ok && data.album) {
          const a = data.album;
          setAlbum(a);
          setFormData({
            title: a.title,
            slug: a.slug,
            eventId: a.eventId || "",
            isPublished: a.isPublished || false,
          });
        } else {
          setError(data.error || "Album not found");
        }
      } catch (err) {
        setError("Failed to load album");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAlbum();
  }, [albumId]);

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

      const res = await fetch(`/api/admin/albums/${albumId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/gallery");
        router.refresh();
      } else {
        setError(data.error || "Failed to update album");
        if (data.error?.includes("slug")) setErrors({ slug: data.error });
      }
    } catch (err) {
      setError("Failed to update album");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    if (files.length > 10) {
      setError("Maximum 10 files at a time");
      return;
    }
    if (album && album.images.length + files.length > 100) {
      setError("Album cannot have more than 100 images");
      return;
    }

    // Get presigned URLs for all files
    const uploadPromises = files.map(async (file) => {
      const uploadKey = `${file.name}-${Date.now()}`;
      setUploading(prev => ({ ...prev, [uploadKey]: true }));
      setUploadProgress(prev => ({ ...prev, [uploadKey]: 0 }));

      try {
        // Get presigned URL
        const signRes = await fetch("/api/upload/sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            folder: "gallery",
            contentType: file.type,
            size: file.size,
          }),
        });
        const signData = await signRes.json();
        if (!signRes.ok) throw new Error(signData.error || "Failed to get upload URL");

        // Upload to R2
        const formData = new FormData();
        Object.entries(signData.fields).forEach(([key, value]) => {
          formData.append(key, value);
        });
        formData.append("file", file);

        const uploadRes = await fetch(signData.uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) throw new Error("Upload failed");

        return { key: signData.key, caption: "" };
      } catch (err) {
        console.error("Upload error:", err);
        throw err;
      } finally {
        setUploading(prev => {
          const next = { ...prev };
          delete next[uploadKey];
          return next;
        });
        setUploadProgress(prev => {
          const next = { ...prev };
          delete next[uploadKey];
          return next;
        });
      }
    });

    try {
      const images = await Promise.all(uploadPromises);
      // Add images to album
      const res = await fetch(`/api/admin/albums/${albumId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ images }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlbum(data.album);
      } else {
        setError(data.error || "Failed to add images");
      }
    } catch (err) {
      if (!err.message?.includes("Failed to add")) {
        setError("Failed to upload images");
      }
      console.error(err);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCaptionChange = async (key, caption) => {
    setUpdatingCaptions(prev => ({ ...prev, [key]: true }));
    try {
      const res = await fetch(`/api/admin/albums/${albumId}/images/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ caption }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlbum(data.album);
      } else {
        setError(data.error || "Failed to update caption");
      }
    } catch (err) {
      setError("Failed to update caption");
      console.error(err);
    } finally {
      setUpdatingCaptions(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSetCover = async (key) => {
    try {
      const res = await fetch(`/api/admin/albums/${albumId}/images/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ setAsCover: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlbum(data.album);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReorder = async (fromIndex, toIndex) => {
    if (fromIndex === toIndex) return;
    setReordering(true);
    try {
      const newImages = [...album.images];
      const [moved] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, moved);

      const res = await fetch(`/api/admin/albums/${albumId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ images: newImages.map((img, i) => ({ key: img.key, caption: img.caption, order: i })) }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlbum(data.album);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReordering(false);
    }
  };

  const handleMoveUp = (index) => {
    if (index > 0) handleReorder(index, index - 1);
  };

  const handleMoveDown = (index) => {
    if (index < album.images.length - 1) handleReorder(index, index + 1);
  };

  const handleDeleteImage = async (key) => {
    if (!confirm("Delete this image? This cannot be undone.")) return;
    setDeletingImages(prev => ({ ...prev, [key]: true }));
    try {
      const res = await fetch(`/api/admin/albums/${albumId}/images/${key}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) {
        setAlbum(data.album);
      } else {
        setError(data.error || "Failed to delete image");
      }
    } catch (err) {
      setError("Failed to delete image");
      console.error(err);
    } finally {
      setDeletingImages(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className="admin-album-form">
        <PageHeader title="Edit Album" subtitle="Manage album details and images" />
        <Card>
          <div className="album-form loading">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="form-group skeleton"></div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (error && !album) {
    return (
      <div className="admin-album-form">
        <PageHeader title="Edit Album" subtitle="Manage album details and images" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-album-form">
      <PageHeader
        title="Edit Album"
        subtitle="Manage album details and images"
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
                <span>Published</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <Link href="/admin/gallery">
              <PillButton variant="gray">Cancel</PillButton>
            </Link>
            <PillButton variant="blue" type="submit" disabled={submitting} loading={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </PillButton>
          </div>
        </form>
      </Card>

      {album && (
        <Card>
          <div className="shell-card-header">
            <h2 className="shell-card-title">Images ({album.images?.length || 0} / 100)</h2>
          </div>
          <div className="shell-card-body">
            <div className="upload-area">
              <input
                ref={fileInputRef}
                type="file"
                id="imageUpload"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
              <label htmlFor="imageUpload" className="upload-label">
                <ImageIcon width="24" height="24" strokeWidth={2} />
                <span>Add Images (max 10 at a time, JPEG/PNG/WebP, 5MB each)</span>
              </label>
            </div>

            {album.images && album.images.length > 0 && (
              <div className="images-grid">
                {album.images.map((img, index) => (
                  <div key={img.key} className="image-item" style={{ borderColor: album.coverUrl === img.url ? "var(--shell-primary)" : "var(--shell-border)" }}>
                    <div className="image-preview">
                      <img src={img.url} alt={img.caption || album.title} />
                      {album.coverUrl === img.url && (
                        <span className="cover-badge">Cover</span>
                      )}
                      {(deletingImages[img.key] || uploading[img.key] || updatingCaptions[img.key]) && (
                        <div className="image-overlay">
                          <Loader2 width="24" height="24" strokeWidth={2} className="spin" />
                        </div>
                      )}
                    </div>
                    <div className="image-controls">
                      <input
                        type="text"
                        value={img.caption || ""}
                        onChange={(e) => handleCaptionChange(img.key, e.target.value)}
                        placeholder="Add caption..."
                        className="caption-input"
                        disabled={updatingCaptions[img.key]}
                      />
                      <div className="image-actions">
                        <button
                          onClick={() => handleSetCover(img.key)}
                          className="icon-btn"
                          title="Set as cover"
                          disabled={album.coverUrl === img.url || deletingImages[img.key]}
                        >
                          <ImageIcon width="16" height="16" strokeWidth={2} />
                        </button>
                        <button
                          onClick={() => handleMoveUp(index)}
                          className="icon-btn"
                          title="Move up"
                          disabled={index === 0 || reordering || deletingImages[img.key]}
                        >
                          <ChevronUp width="16" height="16" strokeWidth={2} />
                        </button>
                        <button
                          onClick={() => handleMoveDown(index)}
                          className="icon-btn"
                          title="Move down"
                          disabled={index === album.images.length - 1 || reordering || deletingImages[img.key]}
                        >
                          <ChevronDown width="16" height="16" strokeWidth={2} />
                        </button>
                        <button
                          onClick={() => handleDeleteImage(img.key)}
                          className="icon-btn danger"
                          title="Delete"
                          disabled={deletingImages[img.key]}
                        >
                          {deletingImages[img.key] ? <Loader2 width="16" height="16" strokeWidth={2} className="spin" /> : <Trash2 width="16" height="16" strokeWidth={2} />}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(!album.images || album.images.length === 0) && (
              <div className="empty-images">
                <ImageIcon width="48" height="48" strokeWidth={1.5} />
                <p>No images yet. Click "Add Images" to upload photos.</p>
              </div>
            )}
          </div>
        </Card>
      )}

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
        .upload-area {
          margin-bottom: 24px;
        }
        .upload-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 20px;
          border: 2px dashed var(--shell-border);
          border-radius: 10px;
          background: var(--shell-bg);
          color: var(--shell-ink);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .upload-label:hover {
          border-color: var(--shell-primary);
          background: rgba(var(--shell-primary-rgb), 0.05);
          color: var(--shell-primary);
        }
        .images-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 16px;
        }
        .image-item {
          position: relative;
          background: var(--shell-card);
          border: 2px solid var(--shell-border);
          border-radius: 10px;
          overflow: hidden;
          transition: border-color 0.15s ease;
        }
        .image-item:hover {
          border-color: var(--shell-primary);
        }
        .image-preview {
          position: relative;
          aspect-ratio: 1;
          overflow: hidden;
        }
        .image-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.2s ease;
        }
        .image-item:hover .image-preview img {
          transform: scale(1.05);
        }
        .cover-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          background: var(--shell-primary);
          color: white;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 4px;
          text-transform: uppercase;
        }
        .image-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }
        .spin {
          animation: spin 1s linear infinite;
          color: white;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .image-controls {
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .caption-input {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid var(--shell-border);
          border-radius: 6px;
          font-size: 13px;
          background: var(--shell-bg);
          color: var(--shell-ink);
        }
        .caption-input:focus {
          outline: none;
          border-color: var(--shell-primary);
        }
        .image-actions {
          display: flex;
          gap: 6px;
        }
        .icon-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 8px;
          border: 1px solid var(--shell-border);
          border-radius: 6px;
          background: var(--shell-card);
          color: var(--shell-ink);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .icon-btn:hover:not(:disabled) {
          background: var(--shell-border);
          color: var(--shell-primary);
        }
        .icon-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .icon-btn.danger:hover:not(:disabled) {
          background: #fef2f2;
          border-color: #fecaca;
          color: var(--shell-danger);
        }
        .empty-images {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          color: var(--shell-muted);
          text-align: center;
        }
        .empty-images svg {
          margin-bottom: 16px;
          opacity: 0.5;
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