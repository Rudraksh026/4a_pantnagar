"use client";

import { useState, useEffect } from "react";

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/..." },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/..." },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/..." },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/..." },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    siteName: "",
    tagline: "",
    logoUrl: "",
    footerText: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    socials: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/admin/settings", { credentials: "include" });
        const data = await res.json();
        if (res.ok && data.settings) {
          setSettings(data.settings);
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSocialChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      socials: { ...prev.socials, [key]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Settings saved successfully" });
        setSettings(data.settings);
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save settings" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to save settings" });
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-settings">
        <div className="page-header">
          <h1>Settings</h1>
        </div>
        <div className="settings-form loading">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="form-group skeleton"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-settings">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      {message && (
        <div className={`message-banner ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="settings-form">
        <section className="settings-section">
          <h2>General</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="siteName">Site Name *</label>
              <input
                type="text"
                id="siteName"
                value={settings.siteName}
                onChange={(e) => handleChange("siteName", e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="tagline">Tagline</label>
              <input
                type="text"
                id="tagline"
                value={settings.tagline}
                onChange={(e) => handleChange("tagline", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="logoUrl">Logo URL</label>
              <input
                type="url"
                id="logoUrl"
                value={settings.logoUrl}
                onChange={(e) => handleChange("logoUrl", e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div className="form-group full-width">
              <label htmlFor="footerText">Footer Text</label>
              <textarea
                id="footerText"
                value={settings.footerText}
                onChange={(e) => handleChange("footerText", e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </section>

        <section className="settings-section">
          <h2>Contact Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="contactEmail">Contact Email</label>
              <input
                type="email"
                id="contactEmail"
                value={settings.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="contactPhone">Contact Phone</label>
              <input
                type="tel"
                id="contactPhone"
                value={settings.contactPhone}
                onChange={(e) => handleChange("contactPhone", e.target.value)}
              />
            </div>
            <div className="form-group full-width">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                value={settings.address}
                onChange={(e) => handleChange("address", e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </section>

        <section className="settings-section">
          <h2>Social Links</h2>
          <p className="section-desc">Enter full URLs for each social platform. Leave blank to hide.</p>
          <div className="form-grid social-grid">
            {SOCIAL_FIELDS.map((field) => (
              <div key={field.key} className="form-group">
                <label htmlFor={`social-${field.key}`}>{field.label}</label>
                <input
                  type="url"
                  id={`social-${field.key}`}
                  value={settings.socials?.[field.key] || ""}
                  onChange={(e) => handleSocialChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      <style jsx>{`
        .admin-settings {
          max-width: 900px;
        }
        .page-header {
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
        }
        .message-banner {
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
          font-size: 14px;
        }
        .message-banner.success {
          background: #dcfce7;
          border: 1px solid #86efac;
          color: #166534;
        }
        .message-banner.error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #991b1b;
        }
        .settings-form {
          background: var(--w);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 24px;
        }
        .settings-section {
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border);
        }
        .settings-section:last-of-type {
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 0;
        }
        .settings-section h2 {
          margin: 0 0 8px;
          font-size: 16px;
          font-weight: 600;
          color: var(--ink);
        }
        .section-desc {
          margin: 0 0 16px;
          font-size: 13px;
          color: var(--muted-ink);
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 16px;
        }
        .form-group.full-width {
          grid-column: 1 / -1;
        }
        .social-grid {
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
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
        .form-group input:focus, .form-group textarea:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.15);
        }
        .form-group textarea {
          resize: vertical;
          min-height: 80px;
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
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
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-primary { background: var(--primary); color: #fff; }
        .btn-primary:hover:not(:disabled) { filter: brightness(1.1); }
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