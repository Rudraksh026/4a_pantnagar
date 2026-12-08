"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminAlumniDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    batch: "",
    course: "",
    branch: "",
    profile: {
      company: "",
      designation: "",
      city: "",
      country: "",
      linkedin: "",
      bio: "",
    },
  });

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch(`/api/admin/alumni/${id}`, { credentials: "include" });
        const data = await res.json();
        if (res.ok) {
          setUser(data.user);
          setFormData({
            name: data.user.name || "",
            phone: data.user.phone || "",
            batch: data.user.batch || "",
            course: data.user.course || "",
            branch: data.user.branch || "",
            profile: data.user.profile || {
              company: "",
              designation: "",
              city: "",
              country: "",
              linkedin: "",
              bio: "",
            },
          });
        } else {
          setError(data.error || "Failed to load alumni");
        }
      } catch (err) {
        setError("Failed to load alumni");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [id]);

  const handleChange = (field, value) => {
    if (field.startsWith("profile.")) {
      const profileField = field.split(".")[1];
      setFormData(prev => ({
        ...prev,
        profile: { ...prev.profile, [profileField]: value },
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/admin/alumni/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setSuccess("Changes saved successfully");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.error || "Failed to save changes");
      }
    } catch (err) {
      setError("Failed to save changes");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-alumni-detail">
        <div className="page-header">
          <Link href="/admin/alumni" className="back-link">← Back to Alumni</Link>
          <h1>Loading...</h1>
        </div>
        <div className="card skeleton-card">
          <div className="skeleton" style={{ width: "200px", height: "24px" }} />
          <div className="skeleton" style={{ width: "300px", height: "16px" }} />
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="admin-alumni-detail">
        <div className="page-header">
          <Link href="/admin/alumni" className="back-link">← Back to Alumni</Link>
          <h1>Alumni Detail</h1>
        </div>
        <div className="error-state">Failed to load alumni</div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const labels = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
    return (
      <span className={`status-badge status-${status}`}>
        {labels[status] || status}
      </span>
    );
  };

  const getMembershipBadge = (type, lifeMemberId) => {
    return (
      <span className={`membership-badge membership-${type}`}>
        {type === "life" ? "Life Member" : "General"}
        {type === "life" && lifeMemberId && <span className="life-member-id"> ({lifeMemberId})</span>}
      </span>
    );
  };

  return (
    <div className="admin-alumni-detail">
      <div className="page-header">
        <Link href="/admin/alumni" className="back-link">← Back to Alumni</Link>
        <h1>{user?.name || "Alumni Detail"}</h1>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      <div className="detail-grid">
        {/* Main Info Card */}
        <div className="card main-card">
          <div className="card-header">
            <h2>Profile Information</h2>
          </div>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email (read-only)</label>
                <input
                  type="email"
                  id="email"
                  value={user?.email || ""}
                  disabled
                  className="readonly-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="batch">Batch</label>
                <input
                  type="number"
                  id="batch"
                  value={formData.batch}
                  onChange={(e) => handleChange("batch", e.target.value ? parseInt(e.target.value, 10) : "")}
                  min={1900}
                  max={2100}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="course">Course</label>
                <input
                  type="text"
                  id="course"
                  value={formData.course}
                  onChange={(e) => handleChange("course", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="branch">Branch</label>
                <input
                  type="text"
                  id="branch"
                  value={formData.branch}
                  onChange={(e) => handleChange("branch", e.target.value)}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar Cards */}
        <div className="sidebar-cards">
          {/* Status & Membership Card */}
          <div className="card status-card">
            <div className="card-header">
              <h2>Status & Membership</h2>
            </div>
            <div className="status-info">
              <div className="info-row">
                <span className="info-label">Status</span>
                <span className="info-value">{getStatusBadge(user?.status)}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Membership</span>
                <span className="info-value">{getMembershipBadge(user?.membershipType, user?.lifeMemberId)}</span>
              </div>
              {user?.membershipType === "life" && user?.lifeMemberSince && (
                <div className="info-row">
                  <span className="info-label">Life Member Since</span>
                  <span className="info-value">{new Date(user.lifeMemberSince).toLocaleDateString()}</span>
                </div>
              )}
              {user?.status === "approved" && user?.approvedAt && (
                <div className="info-row">
                  <span className="info-label">Approved At</span>
                  <span className="info-value">{new Date(user.approvedAt).toLocaleDateString()}</span>
                </div>
              )}
              {user?.status === "rejected" && user?.rejectionReason && (
                <div className="info-row">
                  <span className="info-label">Rejection Reason</span>
                  <span className="info-value rejection-reason">{user.rejectionReason}</span>
                </div>
              )}
              <div className="info-row">
                <span className="info-label">Registered</span>
                <span className="info-value">{new Date(user?.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Profile Details Card */}
          <div className="card profile-card">
            <div className="card-header">
              <h2>Professional Profile</h2>
            </div>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label htmlFor="company">Company</label>
                <input
                  type="text"
                  id="company"
                  value={formData.profile.company}
                  onChange={(e) => handleChange("profile.company", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="designation">Designation</label>
                <input
                  type="text"
                  id="designation"
                  value={formData.profile.designation}
                  onChange={(e) => handleChange("profile.designation", e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    type="text"
                    id="city"
                    value={formData.profile.city}
                    onChange={(e) => handleChange("profile.city", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="country">Country</label>
                  <input
                    type="text"
                    id="country"
                    value={formData.profile.country}
                    onChange={(e) => handleChange("profile.country", e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="linkedin">LinkedIn URL</label>
                <input
                  type="url"
                  id="linkedin"
                  value={formData.profile.linkedin}
                  onChange={(e) => handleChange("profile.linkedin", e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="form-group">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  value={formData.profile.bio}
                  onChange={(e) => handleChange("profile.bio", e.target.value)}
                  rows={4}
                  placeholder="Short professional bio..."
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-alumni-detail {
          max-width: 1200px;
        }
        .page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }
        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--primary);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 8px;
        }
        .back-link:hover {
          text-decoration: underline;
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
        .success-banner {
          background: #dcfce7;
          border: 1px solid #bbf7d0;
          color: #166534;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 24px;
        }
        @media (max-width: 900px) {
          .detail-grid {
            grid-template-columns: 1fr;
          }
          .sidebar-cards {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
        }
        @media (max-width: 600px) {
          .sidebar-cards {
            grid-template-columns: 1fr;
          }
        }
        .card {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        .skeleton-card {
          padding: 24px;
        }
        .card-header {
          padding: 20px 24px;
          border-bottom: 1px solid var(--border);
          background: var(--muted);
        }
        .card-header h2 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
        .form {
          padding: 24px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group label {
          font-size: 13px;
          font-weight: 500;
          color: var(--ink);
        }
        .form-group input,
        .form-group textarea,
        .form-group select {
          padding: 10px 12px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--w);
          color: var(--ink);
        }
        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15);
        }
        .readonly-input {
          background: var(--muted);
          color: var(--muted-ink);
          cursor: not-allowed;
        }
        .form-actions {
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
        }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-primary { background: var(--primary); color: #fff; }
        .btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
        .status-info {
          padding: 24px;
        }
        .info-row {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-label {
          font-size: 12px;
          color: var(--muted-ink);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .info-value {
          font-size: 14px;
          color: var(--ink);
        }
        .rejection-reason {
          background: #fef2f2;
          color: #991b1b;
          padding: 8px 12px;
          border-radius: 6px;
          font-style: italic;
        }
        .status-badge, .membership-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-approved { background: #dcfce7; color: #166534; }
        .status-rejected { background: #fee2e2; color: #991b1b; }
        .membership-general { background: #e5e7eb; color: #374151; }
        .membership-life { background: #fef3c7; color: #92400e; }
        .life-member-id { font-weight: 400; opacity: 0.8; }
        .skeleton {
          background: linear-gradient(90deg, var(--muted) 25%, var(--border) 50%, var(--muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .error-state {
          text-align: center;
          padding: 48px 24px;
          color: var(--muted-ink);
        }
      `}</style>
    </div>
  );
}