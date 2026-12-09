"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditLeaderPage() {
  const params = useParams();
  const router = useRouter();
  const leaderId = params.id;

  const [formData, setFormData] = useState({
    name: "",
    designation: "",
    group: "Office Bearers",
    photoUrl: "",
    bio: "",
    order: 0,
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchLeader() {
      try {
        const res = await fetch(`/api/admin/leaders/${leaderId}`);
        const data = await res.json();
        if (res.ok && data.leader) {
          const leader = data.leader;
          setFormData({
            name: leader.name,
            designation: leader.designation,
            group: leader.group,
            photoUrl: leader.photoUrl || "",
            bio: leader.bio || "",
            order: leader.order || 0,
            isPublished: leader.isPublished || false,
          });
        } else {
          setError(data.error || "Leader not found");
        }
      } catch (err) {
        setError("Failed to load leader");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeader();
  }, [leaderId]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.designation.trim()) newErrors.designation = "Designation is required";
    if (!formData.group.trim()) newErrors.group = "Group is required";
    if (formData.photoUrl && !/^https?:\/\//.test(formData.photoUrl)) newErrors.photoUrl = "Must be a valid URL";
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
        photoUrl: formData.photoUrl || undefined,
        order: parseInt(formData.order, 10) || 0,
      };

      const res = await fetch(`/api/admin/leaders/${leaderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/leadership");
        router.refresh();
      } else {
        setError(data.error || "Failed to update leader");
      }
    } catch (err) {
      setError("Failed to update leader");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-leader-form">
        <div className="page-header">
          <Link href="/admin/leadership" className="btn btn-secondary">← Back</Link>
          <h1>Edit Leader</h1>
        </div>
        <div className="leader-form loading">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="form-group skeleton"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-leader-form">
        <div className="page-header">
          <Link href="/admin/leadership" className="btn btn-secondary">← Back</Link>
          <h1>Edit Leader</h1>
        </div>
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-leader-form">
      <div className="page-header">
        <Link href="/admin/leadership" className="btn btn-secondary">← Back</Link>
        <h1>Edit Leader</h1>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="leader-form">
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className={errors.name ? "error" : ""}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="designation">Designation *</label>
            <input
              type="text"
              id="designation"
              value={formData.designation}
              onChange={(e) => handleChange("designation", e.target.value)}
              required
              className={errors.designation ? "error" : ""}
            />
            {errors.designation && <span className="error-message">{errors.designation}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="group">Group *</label>
            <select
              id="group"
              value={formData.group}
              onChange={(e) => handleChange("group", e.target.value)}
              required
              className={errors.group ? "error" : ""}
            >
              <option value="Office Bearers">Office Bearers</option>
              <option value="Executive Committee">Executive Committee</option>
              <option value="Chapter Heads">Chapter Heads</option>
            </select>
            {errors.group && <span className="error-message">{errors.group}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="photoUrl">Photo URL</label>
            <input
              type="url"
              id="photoUrl"
              value={formData.photoUrl}
              onChange={(e) => handleChange("photoUrl", e.target.value)}
              className={errors.photoUrl ? "error" : ""}
            />
            {errors.photoUrl && <span className="error-message">{errors.photoUrl}</span>}
            <p className="field-hint">External image URL (e.g., from R2/CDN)</p>
          </div>

          <div className="form-group">
            <label htmlFor="order">Display Order</label>
            <input
              type="number"
              id="order"
              value={formData.order}
              onChange={(e) => handleChange("order", e.target.value)}
              min="0"
            />
            <p className="field-hint">Lower numbers appear first</p>
          </div>

          <div className="form-group full-width">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              rows={3}
              maxLength={1000}
            />
            <p className="field-hint">Short biography (max 1000 characters)</p>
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
          <Link href="/admin/leadership" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .admin-leader-form {
          max-width: 800px;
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
        .leader-form {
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
        .form-group input, .form-group textarea, .form-group select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--w);
          color: var(--ink);
          font-family: inherit;
        }
        .form-group input.error, .form-group textarea.error, .form-group select.error {
          border-color: #ef4444;
        }
        .form-group input:focus, .form-group textarea:focus, .form-group select:focus {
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