"use client";

import { useEffect, useState, useRef } from "react";
import { mediaUrl, getInitials } from "@/lib/media";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export default function ProfilePage() {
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
  const [errors, setErrors] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/alumni/profile", { credentials: "include" });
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
          if (data.user.profile?.photoKey) {
            setPhotoPreview(mediaUrl(data.user.profile.photoKey));
          }
        } else {
          if (res.status === 401 || res.status === 403) {
            window.location.href = "/?login=1";
          } else {
            setError(data.error || "Failed to load profile");
          }
        }
      } catch {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "name":
        if (!value.trim()) newErrors.name = "Name is required";
        else if (value.length > 100) newErrors.name = "Name must be 100 characters or less";
        else delete newErrors.name;
        break;
      case "phone":
        if (value && !/^[\d\s\-\+\(\)]{7,20}$/.test(value)) {
          newErrors.phone = "Invalid phone format";
        } else {
          delete newErrors.phone;
        }
        break;
      case "batch":
        if (value && (value < 1900 || value > 2100 || !Number.isInteger(Number(value)))) {
          newErrors.batch = "Batch must be a valid year (1900-2100)";
        } else {
          delete newErrors.batch;
        }
        break;
      case "course":
        if (value && value.length > 100) newErrors.course = "Course must be 100 characters or less";
        else delete newErrors.course;
        break;
      case "branch":
        if (value && value.length > 100) newErrors.branch = "Branch must be 100 characters or less";
        else delete newErrors.branch;
        break;
      case "profile.company":
        if (value && value.length > 100) newErrors["profile.company"] = "Company must be 100 characters or less";
        else delete newErrors["profile.company"];
        break;
      case "profile.designation":
        if (value && value.length > 100) newErrors["profile.designation"] = "Designation must be 100 characters or less";
        else delete newErrors["profile.designation"];
        break;
      case "profile.city":
        if (value && value.length > 100) newErrors["profile.city"] = "City must be 100 characters or less";
        else delete newErrors["profile.city"];
        break;
      case "profile.country":
        if (value && value.length > 100) newErrors["profile.country"] = "Country must be 100 characters or less";
        else delete newErrors["profile.country"];
        break;
      case "profile.linkedin":
        if (value && !/^https?:\/\/.+/.test(value)) {
          newErrors["profile.linkedin"] = "Please enter a valid URL starting with http:// or https://";
        } else {
          delete newErrors["profile.linkedin"];
        }
        break;
      case "profile.bio":
        if (value && value.length > 500) newErrors["profile.bio"] = "Bio must be 500 characters or less";
        else delete newErrors["profile.bio"];
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    if (field.startsWith("profile.")) {
      const profileField = field.split(".")[1];
      setFormData(prev => ({
        ...prev,
        profile: { ...prev.profile, [profileField]: value },
      }));
      validateField(field, value);
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
      validateField(field, value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate all fields
    const fieldsToValidate = [
      ["name", formData.name],
      ["phone", formData.phone],
      ["batch", formData.batch],
      ["course", formData.course],
      ["branch", formData.branch],
      ["profile.company", formData.profile.company],
      ["profile.designation", formData.profile.designation],
      ["profile.city", formData.profile.city],
      ["profile.country", formData.profile.country],
      ["profile.linkedin", formData.profile.linkedin],
      ["profile.bio", formData.profile.bio],
    ];

    let allValid = true;
    fieldsToValidate.forEach(([field, value]) => {
      if (!validateField(field, value)) allValid = false;
    });

    if (!allValid) return;

    setSaving(true);
    try {
      const res = await fetch("/api/alumni/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setSuccess("Profile saved successfully");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.error || "Failed to save profile");
      }
    } catch {
      setError("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are allowed");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("File size must be less than 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhotoPreview(event.target.result);
    };
    reader.readAsDataURL(file);

    uploadPhoto(file);
  };

  const uploadPhoto = async (file) => {
    setUploading(true);
    setUploadProgress(0);
    setError(null);

    try {
      // 1. Get signed upload URL
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          folder: "profiles",
          contentType: file.type,
          size: file.size,
        }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) throw new Error(signData.error || "Failed to get upload URL");

      // 2. Upload to R2
      const formData = new FormData();
      Object.entries(signData.fields).forEach(([key, value]) => {
        formData.append(key, value);
      });
      formData.append("file", file);

      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        });
        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error("Upload failed"));
        });
        xhr.addEventListener("error", () => reject(new Error("Upload failed")));
        xhr.open("POST", signData.uploadUrl);
        xhr.send(formData);
      });

      // 3. Save photo key to profile
      const saveRes = await fetch("/api/alumni/profile/photo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ key: signData.key }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) throw new Error(saveData.error || "Failed to save photo");

      setUser(saveData.user);
      setSuccess("Photo uploaded successfully");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to upload photo");
      // Revert preview on error
      if (user?.profile?.photoKey) {
        setPhotoPreview(mediaUrl(user.profile.photoKey));
      } else {
        setPhotoPreview(null);
      }
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePhotoRemove = async () => {
    if (!confirm("Are you sure you want to remove your profile photo?")) return;

    setError(null);
    try {
      const res = await fetch("/api/alumni/profile/photo", {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setPhotoPreview(null);
        setSuccess("Photo removed successfully");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.error || "Failed to remove photo");
      }
    } catch {
      setError("Failed to remove photo");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="page-header">
          <h1>My Profile</h1>
        </div>
        <div className="card">
          <div className="card-body">
            <div className="skeleton" style={{ width: "300px", height: "40px", marginBottom: "24px" }} />
            <div className="skeleton" style={{ width: "100%", height: "400px" }} />
          </div>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="dashboard-page">
        <div className="page-header">
          <h1>My Profile</h1>
        </div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  const photoUrl = user?.profile?.photoKey ? mediaUrl(user.profile.photoKey) : null;
  const initials = getInitials(user?.name);
  const bioLength = formData.profile.bio?.length || 0;

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>My Profile</h1>
        <p className="subtitle">Manage your personal and professional information</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card">
        <div className="card-header">
          <h2>Profile Photo</h2>
        </div>
        <div className="card-body">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
            <div className="photo-upload" style={{ width: "120px", height: "120px" }}>
              <div className="avatar" style={{ width: "100%", height: "100%" }}>
                {photoPreview ? (
                  <img src={photoPreview} alt={user.name} />
                ) : (
                  initials
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoSelect}
                disabled={uploading}
                style={{ display: "none" }}
              />
              <div className="overlay" onClick={() => fileInputRef.current?.click()}>
                <span>📷</span>
              </div>
            </div>

            {uploading && (
              <div style={{ width: "200px", textAlign: "center" }}>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
                <p style={{ fontSize: "13px", color: "var(--muted-ink)", marginTop: "8px" }}>
                  Uploading... {uploadProgress}%
                </p>
              </div>
            )}

            <div className="photo-actions">
              {!uploading && photoPreview && !photoUrl && (
                <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                  Change Photo
                </button>
              )}
              {!uploading && photoPreview && (
                <button type="button" className="btn btn-danger" onClick={handlePhotoRemove} disabled={uploading}>
                  Remove
                </button>
              )}
            </div>

            <p className="field-hint" style={{ textAlign: "center", maxWidth: "300px" }}>
              JPEG, PNG, or WebP • Max 5 MB • Click the photo to change
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginTop: "24px" }}>
          <div className="card-header">
            <h2>Personal Information</h2>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                  className={errors.name ? "error" : ""}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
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
                  placeholder="+91 98765 43210"
                  className={errors.phone ? "error" : ""}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="batch">Batch</label>
                <input
                  type="number"
                  id="batch"
                  value={formData.batch}
                  onChange={(e) => handleChange("batch", e.target.value ? parseInt(e.target.value, 10) : "")}
                  min="1900"
                  max="2100"
                  placeholder="2020"
                  className={errors.batch ? "error" : ""}
                />
                {errors.batch && <span className="field-error">{errors.batch}</span>}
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
                  placeholder="B.Tech"
                  className={errors.course ? "error" : ""}
                />
                {errors.course && <span className="field-error">{errors.course}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="branch">Branch</label>
                <input
                  type="text"
                  id="branch"
                  value={formData.branch}
                  onChange={(e) => handleChange("branch", e.target.value)}
                  placeholder="Computer Science"
                  className={errors.branch ? "error" : ""}
                />
                {errors.branch && <span className="field-error">{errors.branch}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: "24px" }}>
          <div className="card-header">
            <h2>Professional Information</h2>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="company">Company</label>
                <input
                  type="text"
                  id="company"
                  value={formData.profile.company}
                  onChange={(e) => handleChange("profile.company", e.target.value)}
                  placeholder="Company name"
                  className={errors["profile.company"] ? "error" : ""}
                />
                {errors["profile.company"] && <span className="field-error">{errors["profile.company"]}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="designation">Designation</label>
                <input
                  type="text"
                  id="designation"
                  value={formData.profile.designation}
                  onChange={(e) => handleChange("profile.designation", e.target.value)}
                  placeholder="Software Engineer"
                  className={errors["profile.designation"] ? "error" : ""}
                />
                {errors["profile.designation"] && <span className="field-error">{errors["profile.designation"]}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  value={formData.profile.city}
                  onChange={(e) => handleChange("profile.city", e.target.value)}
                  placeholder="City"
                  className={errors["profile.city"] ? "error" : ""}
                />
                {errors["profile.city"] && <span className="field-error">{errors["profile.city"]}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="country">Country</label>
                <input
                  type="text"
                  id="country"
                  value={formData.profile.country}
                  onChange={(e) => handleChange("profile.country", e.target.value)}
                  placeholder="India"
                  className={errors["profile.country"] ? "error" : ""}
                />
                {errors["profile.country"] && <span className="field-error">{errors["profile.country"]}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="linkedin">LinkedIn URL</label>
              <input
                type="url"
                id="linkedin"
                value={formData.profile.linkedin}
                onChange={(e) => handleChange("profile.linkedin", e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
                className={errors["profile.linkedin"] ? "error" : ""}
              />
              {errors["profile.linkedin"] && <span className="field-error">{errors["profile.linkedin"]}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio <span style={{ fontWeight: "normal", color: "var(--muted-ink)" }}>({bioLength}/500)</span></label>
              <textarea
                id="bio"
                value={formData.profile.bio}
                onChange={(e) => handleChange("profile.bio", e.target.value)}
                rows={4}
                placeholder="Tell us about yourself..."
                maxLength={500}
                className={errors["profile.bio"] ? "error" : ""}
              />
              {errors["profile.bio"] && <span className="field-error">{errors["profile.bio"]}</span>}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: "24px" }}>
          <div className="card-header">
            <h2>Account Information</h2>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label>Membership Type</label>
                <div className={`membership-badge membership-${user?.membershipType}`}>
                  {user?.membershipType === "life" ? "Life Member" : "General Member"}
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <span className={`status-badge status-${user?.status}`}>
                  {user?.status === "pending" ? "Pending Approval" : user?.status === "approved" ? "Approved" : "Rejected"}
                </span>
              </div>
            </div>
            {user?.membershipType === "life" && (
              <div className="life-member-details">
                <div className="life-member-detail">
                  <span className="label">Life Member ID</span>
                  <span className="value">{user.lifeMemberId}</span>
                </div>
                <div className="life-member-detail">
                  <span className="label">Member Since</span>
                  <span className="value">{user.lifeMemberSince ? new Date(user.lifeMemberSince).getFullYear() : "N/A"}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .dashboard-page {
          max-width: var(--max);
          margin: 0 auto;
          padding: 24px;
        }
        .page-header {
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0 0 8px;
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 600;
          color: var(--ink);
        }
        .subtitle {
          color: var(--muted-ink);
          font-size: 15px;
        }
        .readonly-input {
          background: var(--muted);
          color: var(--muted-ink);
          cursor: not-allowed;
        }
        .overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          opacity: 0;
          transition: opacity 0.2s ease;
          cursor: pointer;
        }
        .photo-upload:hover .overlay {
          opacity: 1;
        }
        .photo-upload .overlay span {
          color: var(--w);
          font-size: 28px;
        }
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
      `}</style>
    </div>
  );
}