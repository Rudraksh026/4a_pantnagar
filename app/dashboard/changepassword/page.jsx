"use client";

import { useState } from "react";

export default function ChangePasswordPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "currentPassword":
        if (!value) newErrors.currentPassword = "Current password is required";
        else delete newErrors.currentPassword;
        break;
      case "newPassword":
        if (!value) newErrors.newPassword = "New password is required";
        else if (value.length < 8) newErrors.newPassword = "Password must be at least 8 characters";
        else if (!/[A-Z]/.test(value)) newErrors.newPassword = "Password must contain at least one uppercase letter";
        else if (!/[a-z]/.test(value)) newErrors.newPassword = "Password must contain at least one lowercase letter";
        else if (!/[0-9]/.test(value)) newErrors.newPassword = "Password must contain at least one number";
        else delete newErrors.newPassword;

        // Also validate confirm if it has a value
        if (formData.confirmPassword && value !== formData.confirmPassword) {
          newErrors.confirmPassword = "Passwords do not match";
        } else if (formData.confirmPassword) {
          delete newErrors.confirmPassword;
        }
        break;
      case "confirmPassword":
        if (!value) newErrors.confirmPassword = "Please confirm your new password";
        else if (value !== formData.newPassword) newErrors.confirmPassword = "Passwords do not match";
        else delete newErrors.confirmPassword;
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validate all fields
    const allValid =
      validateField("currentPassword", formData.currentPassword) &&
      validateField("newPassword", formData.newPassword) &&
      validateField("confirmPassword", formData.confirmPassword);

    if (!allValid) return;

    setLoading(true);
    try {
      const res = await fetch("/api/alumni/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Password changed successfully. You can continue using your account.");
        setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setErrors({});
      } else {
        if (res.status === 400 && data.error?.includes("Current password")) {
          setErrors({ currentPassword: data.error });
        } else {
          setError(data.error || "Failed to change password");
        }
      }
    } catch {
      setError("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Change Password</h1>
        <p className="subtitle">Update your account password</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card" style={{ maxWidth: "500px" }}>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="currentPassword">Current Password *</label>
              <div className="password-wrapper">
                <input
                  type={showCurrent ? "text" : "password"}
                  id="currentPassword"
                  value={formData.currentPassword}
                  onChange={(e) => handleChange("currentPassword", e.target.value)}
                  autoComplete="current-password"
                  className={errors.currentPassword ? "error" : ""}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                  disabled={loading}
                >
                  {showCurrent ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.currentPassword && <span className="field-error">{errors.currentPassword}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">New Password *</label>
              <div className="password-wrapper">
                <input
                  type={showNew ? "text" : "password"}
                  id="newPassword"
                  value={formData.newPassword}
                  onChange={(e) => handleChange("newPassword", e.target.value)}
                  autoComplete="new-password"
                  className={errors.newPassword ? "error" : ""}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                  disabled={loading}
                >
                  {showNew ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.newPassword && <span className="field-error">{errors.newPassword}</span>}
              <p className="field-hint">
                Must be at least 8 characters with uppercase, lowercase, and number
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password *</label>
              <div className="password-wrapper">
                <input
                  type={showConfirm ? "text" : "password"}
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  autoComplete="new-password"
                  className={errors.confirmPassword ? "error" : ""}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  disabled={loading}
                >
                  {showConfirm ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Changing..." : "Change Password"}
              </button>
            </div>
          </form>
        </div>
      </div>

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
        .password-wrapper {
          position: relative;
        }
        .password-wrapper input {
          padding-right: 48px;
        }
        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: var(--muted-ink);
          font-size: 18px;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .password-toggle:hover {
          color: var(--ink);
        }
        .password-toggle:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}