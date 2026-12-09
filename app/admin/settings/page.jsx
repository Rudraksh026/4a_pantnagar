"use client";

import { useState, useEffect } from "react";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    siteName: "",
    tagline: "",
    logoUrl: "",
    footerText: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    socials: {
      facebook: "",
      instagram: "",
      linkedin: "",
      youtube: "",
      x: "",
    },
    university: {
      name: "",
      tagline: "",
      logoUrl: "",
      websiteUrl: "",
      description: "",
      imageUrl: "",
    },
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          ...formData,
          ...data,
          socials: { ...formData.socials, ...data.socials },
          university: { ...formData.university, ...data.university },
        });
      } else if (res.status === 401) {
        window.location.href = "/?login=1";
      }
    } catch {
      setError("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => {
      if (field.startsWith("socials.")) {
        const key = field.split(".")[1];
        return { ...prev, socials: { ...prev.socials, [key]: value } };
      }
      if (field.startsWith("university.")) {
        const key = field.split(".")[1];
        return { ...prev, university: { ...prev.university, [key]: value } };
      }
      return { ...prev, [field]: value };
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.siteName.trim()) newErrors.siteName = "Site name is required";
    if (formData.logoUrl && !isValidUrl(formData.logoUrl)) newErrors.logoUrl = "Invalid URL";
    if (formData.contactEmail && !isValidEmail(formData.contactEmail)) newErrors.contactEmail = "Invalid email";
    if (formData.university.websiteUrl && !isValidUrl(formData.university.websiteUrl)) newErrors["university.websiteUrl"] = "Invalid URL";
    if (formData.university.logoUrl && !isValidUrl(formData.university.logoUrl)) newErrors["university.logoUrl"] = "Invalid URL";
    if (formData.university.imageUrl && !isValidUrl(formData.university.imageUrl)) newErrors["university.imageUrl"] = "Invalid URL";
    Object.keys(formData.socials).forEach((key) => {
      if (formData.socials[key] && !isValidUrl(formData.socials[key])) {
        newErrors[`socials.${key}`] = "Invalid URL";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!validateForm()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Settings saved successfully");
      } else {
        if (res.status === 400 && data.details) {
          const fieldErrors = {};
          Object.keys(data.details).forEach((key) => {
            if (data.details[key].length > 0) {
              fieldErrors[key] = data.details[key][0];
            }
          });
          setErrors(fieldErrors);
        }
        setError(data.error || "Failed to save settings");
      }
    } catch {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings">
        <PageHeader
          title="Settings"
          subtitle="Configure site-wide settings"
        />
        <Card>
          <div className="skeleton" style={{ height: "200px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-settings">
      <PageHeader
        title="Settings"
        subtitle="Configure site-wide settings"
      />

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      <form onSubmit={handleSubmit}>
        <Card>
          <div className="card-header">
            <h2>General Settings</h2>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="siteName">Site Name *</label>
              <input
                type="text"
                id="siteName"
                value={formData.siteName}
                onChange={(e) => handleChange("siteName", e.target.value)}
                className={`shell-input ${errors.siteName ? "error" : ""}`}
                disabled={saving}
              />
              {errors.siteName && <span className="field-error">{errors.siteName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="tagline">Tagline</label>
              <input
                type="text"
                id="tagline"
                value={formData.tagline}
                onChange={(e) => handleChange("tagline", e.target.value)}
                placeholder="A short tagline for the site"
                className="shell-input"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="logoUrl">Logo URL</label>
              <input
                type="url"
                id="logoUrl"
                value={formData.logoUrl}
                onChange={(e) => handleChange("logoUrl", e.target.value)}
                placeholder="https://example.com/logo.png"
                className={`shell-input ${errors.logoUrl ? "error" : ""}`}
                disabled={saving}
              />
              {errors.logoUrl && <span className="field-error">{errors.logoUrl}</span>}
              <p className="field-hint">Full URL to the site logo (optional)</p>
            </div>

            <div className="form-group">
              <label htmlFor="footerText">Footer Text</label>
              <textarea
                id="footerText"
                value={formData.footerText}
                onChange={(e) => handleChange("footerText", e.target.value)}
                rows={3}
                placeholder="Copyright notice, etc."
                className="shell-textarea"
                disabled={saving}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contactEmail">Contact Email</label>
                <input
                  type="email"
                  id="contactEmail"
                  value={formData.contactEmail}
                  onChange={(e) => handleChange("contactEmail", e.target.value)}
                  className={`shell-input ${errors.contactEmail ? "error" : ""}`}
                  disabled={saving}
                />
                {errors.contactEmail && <span className="field-error">{errors.contactEmail}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="contactPhone">Contact Phone</label>
                <input
                  type="text"
                  id="contactPhone"
                  value={formData.contactPhone}
                  onChange={(e) => handleChange("contactPhone", e.target.value)}
                  placeholder="+91 XXXXXXXXXX"
                  className="shell-input"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                rows={2}
                placeholder="Institute address"
                className="shell-textarea"
                disabled={saving}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h2>University</h2>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="universityName">University Name *</label>
              <input
                type="text"
                id="universityName"
                value={formData.university.name}
                onChange={(e) => handleChange("university.name", e.target.value)}
                placeholder="e.g., G.B. Pant University of Agriculture & Technology"
                className={`shell-input ${errors["university.name"] ? "error" : ""}`}
                disabled={saving}
              />
              {errors["university.name"] && <span className="field-error">{errors["university.name"]}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="universityTagline">Tagline</label>
              <input
                type="text"
                id="universityTagline"
                value={formData.university.tagline}
                onChange={(e) => handleChange("university.tagline", e.target.value)}
                placeholder="A short tagline for the university"
                className="shell-input"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="universityLogoUrl">Logo URL</label>
              <input
                type="url"
                id="universityLogoUrl"
                value={formData.university.logoUrl}
                onChange={(e) => handleChange("university.logoUrl", e.target.value)}
                placeholder="https://example.com/university-logo.png"
                className={`shell-input ${errors["university.logoUrl"] ? "error" : ""}`}
                disabled={saving}
              />
              {errors["university.logoUrl"] && <span className="field-error">{errors["university.logoUrl"]}</span>}
              <p className="field-hint">Full URL to the university logo (optional)</p>
            </div>

            <div className="form-group">
              <label htmlFor="universityWebsiteUrl">Website URL</label>
              <input
                type="url"
                id="universityWebsiteUrl"
                value={formData.university.websiteUrl}
                onChange={(e) => handleChange("university.websiteUrl", e.target.value)}
                placeholder="https://gbpuat.ac.in"
                className={`shell-input ${errors["university.websiteUrl"] ? "error" : ""}`}
                disabled={saving}
              />
              {errors["university.websiteUrl"] && <span className="field-error">{errors["university.websiteUrl"]}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="universityDescription">Description</label>
              <textarea
                id="universityDescription"
                value={formData.university.description}
                onChange={(e) => handleChange("university.description", e.target.value)}
                rows={3}
                placeholder="Brief description of the university"
                className="shell-textarea"
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="universityImageUrl">Image URL</label>
              <input
                type="url"
                id="universityImageUrl"
                value={formData.university.imageUrl}
                onChange={(e) => handleChange("university.imageUrl", e.target.value)}
                placeholder="https://example.com/campus-image.jpg"
                className={`shell-input ${errors["university.imageUrl"] ? "error" : ""}`}
                disabled={saving}
              />
              {errors["university.imageUrl"] && <span className="field-error">{errors["university.imageUrl"]}</span>}
              <p className="field-hint">Campus or university banner image (optional)</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h2>Social Media Links</h2>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="facebook">Facebook</label>
                <input
                  type="url"
                  id="facebook"
                  value={formData.socials.facebook}
                  onChange={(e) => handleChange("socials.facebook", e.target.value)}
                  placeholder="https://facebook.com/..."
                  className={`shell-input ${errors["socials.facebook"] ? "error" : ""}`}
                  disabled={saving}
                />
                {errors["socials.facebook"] && <span className="field-error">{errors["socials.facebook"]}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="instagram">Instagram</label>
                <input
                  type="url"
                  id="instagram"
                  value={formData.socials.instagram}
                  onChange={(e) => handleChange("socials.instagram", e.target.value)}
                  placeholder="https://instagram.com/..."
                  className={`shell-input ${errors["socials.instagram"] ? "error" : ""}`}
                  disabled={saving}
                />
                {errors["socials.instagram"] && <span className="field-error">{errors["socials.instagram"]}</span>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="linkedin">LinkedIn</label>
                <input
                  type="url"
                  id="linkedin"
                  value={formData.socials.linkedin}
                  onChange={(e) => handleChange("socials.linkedin", e.target.value)}
                  placeholder="https://linkedin.com/..."
                  className={`shell-input ${errors["socials.linkedin"] ? "error" : ""}`}
                  disabled={saving}
                />
                {errors["socials.linkedin"] && <span className="field-error">{errors["socials.linkedin"]}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="youtube">YouTube</label>
                <input
                  type="url"
                  id="youtube"
                  value={formData.socials.youtube}
                  onChange={(e) => handleChange("socials.youtube", e.target.value)}
                  placeholder="https://youtube.com/..."
                  className={`shell-input ${errors["socials.youtube"] ? "error" : ""}`}
                  disabled={saving}
                />
                {errors["socials.youtube"] && <span className="field-error">{errors["socials.youtube"]}</span>}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="x">X (Twitter)</label>
              <input
                type="url"
                id="x"
                value={formData.socials.x}
                onChange={(e) => handleChange("socials.x", e.target.value)}
                placeholder="https://x.com/..."
                className={`shell-input ${errors["socials.x"] ? "error" : ""}`}
                disabled={saving}
              />
              {errors["socials.x"] && <span className="field-error">{errors["socials.x"]}</span>}
            </div>

            <div className="form-actions">
              <PillButton variant="blue" type="submit" disabled={saving} loading={saving}>
                {saving ? "Saving..." : "Save Settings"}
              </PillButton>
            </div>
          </div>
        </Card>
      </form>

      <style jsx>{`
        .admin-settings {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .card-header {
          padding: 20px 24px;
          border-bottom: 1px solid var(--shell-border);
          background: var(--shell-bg);
        }
        .card-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .card-body {
          padding: 24px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group label {
          font-size: 13px;
          font-weight: 500;
          color: var(--shell-ink);
        }
        .shell-input.error,
        .shell-textarea.error {
          border-color: var(--shell-danger);
        }
        .shell-input.error:focus,
        .shell-textarea.error:focus {
          box-shadow: 0 0 0 3px rgba(var(--shell-danger-rgb), 0.15);
        }
        .field-error {
          font-size: 12px;
          color: var(--shell-danger);
          min-height: 16px;
        }
        .field-hint {
          font-size: 12px;
          color: var(--shell-muted);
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
        .form-actions {
          display: flex;
          gap: 12px;
          margin-top: 24px;
          padding-top: 24px;
          border-top: 1px solid var(--shell-border);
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