"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditFeaturedAlumniPage() {
  const params = useParams();
  const router = useRouter();
  const alumniId = params.id;

  const [formData, setFormData] = useState({
    name: "",
    batch: "",
    branch: "",
    currentRole: "",
    company: "",
    photoUrl: "",
    testimonial: "",
    linkedinUrl: "",
    order: 0,
    isPublished: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAlumni() {
      try {
        const res = await fetch(`/api/admin/featured-alumni/${alumniId}`);
        const data = await res.json();
        if (res.ok && data.featuredAlumni) {
          const alumni = data.featuredAlumni;
          setFormData({
            name: alumni.name,
            batch: alumni.batch,
            branch: alumni.branch,
            currentRole: alumni.currentRole,
            company: alumni.company,
            photoUrl: alumni.photoUrl || "",
            testimonial: alumni.testimonial || "",
            linkedinUrl: alumni.linkedinUrl || "",
            order: alumni.order || 0,
            isPublished: alumni.isPublished || false,
          });
        } else {
          setError(data.error || "Featured alumni not found");
        }
      } catch (err) {
        setError("Failed to load featured alumni");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchAlumni();
  }, [alumniId]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.batch.trim()) newErrors.batch = "Batch is required";
    if (!formData.branch.trim()) newErrors.branch = "Branch is required";
    if (!formData.currentRole.trim()) newErrors.currentRole = "Current role is required";
    if (!formData.company.trim()) newErrors.company = "Company is required";
    if (formData.photoUrl && !/^https?:\/\//.test(formData.photoUrl)) newErrors.photoUrl = "Must be a valid URL";
    if (formData.linkedinUrl && !/^https?:\/\//.test(formData.linkedinUrl)) newErrors.linkedinUrl = "Must be a valid URL";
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
        testimonial: formData.testimonial || undefined,
        linkedinUrl: formData.linkedinUrl || undefined,
        order: parseInt(formData.order, 10) || 0,
      };

      const res = await fetch(`/api/admin/featured-alumni/${alumniId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        router.push("/admin/featured-alumni");
        router.refresh();
      } else {
        setError(data.error || "Failed to update featured alumni");
      }
    } catch (err) {
      setError("Failed to update featured alumni");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-featured-alumni-form">
        <div className="page-header">
          <Link href="/admin/featured-alumni" className="btn btn-secondary">← Back</Link>
          <h1>Edit Featured Alumni</h1>
        </div>
        <div className="featured-alumni-form loading">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="form-group skeleton"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-featured-alumni-form">
        <div className="page-header">
          <Link href="/admin/featured-alumni" className="btn btn-secondary">← Back</Link>
          <h1>Edit Featured Alumni</h1>
        </div>
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  return (
    <div className="admin-featured-alumni-form">
      <div className="page-header">
        <Link href="/admin/featured-alumni" className="btn btn-secondary">← Back</Link>
        <h1>Edit Featured Alumni</h1>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="featured-alumni-form">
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
            <label htmlFor="batch">Batch *</label>
            <input
              type="text"
              id="batch"
              value={formData.batch}
              onChange={(e) => handleChange("batch", e.target.value)}
              required
              className={errors.batch ? "error" : ""}
              placeholder="e.g., 2015"
            />
            {errors.batch && <span className="error-message">{errors.batch}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="branch">Branch *</label>
            <input
              type="text"
              id="branch"
              value={formData.branch}
              onChange={(e) => handleChange("branch", e.target.value)}
              required
              className={errors.branch ? "error" : ""}
              placeholder="e.g., Computer Science"
            />
            {errors.branch && <span className="error-message">{errors.branch}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="currentRole">Current Role *</label>
            <input
              type="text"
              id="currentRole"
              value={formData.currentRole}
              onChange={(e) => handleChange("currentRole", e.target.value)}
              required
              className={errors.currentRole ? "error" : ""}
              placeholder="e.g., Senior Software Engineer"
            />
            {errors.currentRole && <span className="error-message">{errors.currentRole}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="company">Company *</label>
            <input
              type="text"
              id="company"
              value={formData.company}
              onChange={(e) => handleChange("company", e.target.value)}
              required
              className={errors.company ? "error" : ""}
              placeholder="e.g., Google"
            />
            {errors.company && <span className="error-message">{errors.company}</span>}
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
            <label htmlFor="linkedinUrl">LinkedIn URL</label>
            <input
              type="url"
              id="linkedinUrl"
              value={formData.linkedinUrl}
              onChange={(e) => handleChange("linkedinUrl", e.target.value)}
              className={errors.linkedinUrl ? "error" : ""}
            />
            {errors.linkedinUrl && <span className="error-message">{errors.linkedinUrl}</span>}
            <p className="field-hint">LinkedIn profile URL</p>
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
            <label htmlFor="testimonial">Testimonial</label>
            <textarea
              id="testimonial"
              value={formData.testimonial}
              onChange={(e) => handleChange("testimonial", e.target.value)}
              rows={3}
              maxLength={1000}
            />
            <p className="field-hint">Alumni testimonial (max 1000 characters)</p>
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
          <Link href="/admin/featured-alumni" className="btn btn-secondary">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .admin-featured-alumni-form {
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
        .featured-alumni-form {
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