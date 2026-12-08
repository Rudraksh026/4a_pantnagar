"use client";

import { useState } from "react";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import "../../components/dashboard/shell.css";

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
    <div className="shell-container">
      <PageHeader
        title="Change Password"
        subtitle="Update your account password"
      >
        <Link href="/dashboard">
          <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
            Back
          </PillButton>
        </Link>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      <Card style={{ maxWidth: "500px" }}>
        <div className="shell-card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "20px" }}>
              <label htmlFor="currentPassword" style={{ fontSize: "13px", fontWeight: "500", color: "var(--shell-ink)" }}>Current Password *</label>
              <div className="password-wrapper" style={{ position: "relative" }}>
                <input
                  type={showCurrent ? "text" : "password"}
                  id="currentPassword"
                  value={formData.currentPassword}
                  onChange={(e) => handleChange("currentPassword", e.target.value)}
                  autoComplete="current-password"
                  className={`shell-input ${errors.currentPassword ? "error" : ""}`}
                  disabled={loading}
                  style={{ paddingRight: "48px" }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                  disabled={loading}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--shell-muted)", fontSize: "18px", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  {showCurrent ? <EyeOff width="20" height="20" strokeWidth={2} /> : <Eye width="20" height="20" strokeWidth={2} />}
                </button>
              </div>
              {errors.currentPassword && <span className="field-error" style={{ fontSize: "12px", color: "var(--shell-danger)", minHeight: "16px" }}>{errors.currentPassword}</span>}
            </div>

            <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "20px" }}>
              <label htmlFor="newPassword" style={{ fontSize: "13px", fontWeight: "500", color: "var(--shell-ink)" }}>New Password *</label>
              <div className="password-wrapper" style={{ position: "relative" }}>
                <input
                  type={showNew ? "text" : "password"}
                  id="newPassword"
                  value={formData.newPassword}
                  onChange={(e) => handleChange("newPassword", e.target.value)}
                  autoComplete="new-password"
                  className={`shell-input ${errors.newPassword ? "error" : ""}`}
                  disabled={loading}
                  style={{ paddingRight: "48px" }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? "Hide password" : "Show password"}
                  disabled={loading}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--shell-muted)", fontSize: "18px", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  {showNew ? <EyeOff width="20" height="20" strokeWidth={2} /> : <Eye width="20" height="20" strokeWidth={2} />}
                </button>
              </div>
              {errors.newPassword && <span className="field-error" style={{ fontSize: "12px", color: "var(--shell-danger)", minHeight: "16px" }}>{errors.newPassword}</span>}
              <p className="field-hint" style={{ fontSize: "12px", color: "var(--shell-muted)", marginTop: "4px" }}>
                Must be at least 8 characters with uppercase, lowercase, and number
              </p>
            </div>

            <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "24px" }}>
              <label htmlFor="confirmPassword" style={{ fontSize: "13px", fontWeight: "500", color: "var(--shell-ink)" }}>Confirm New Password *</label>
              <div className="password-wrapper" style={{ position: "relative" }}>
                <input
                  type={showConfirm ? "text" : "password"}
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  autoComplete="new-password"
                  className={`shell-input ${errors.confirmPassword ? "error" : ""}`}
                  disabled={loading}
                  style={{ paddingRight: "48px" }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  disabled={loading}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--shell-muted)", fontSize: "18px", padding: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  {showConfirm ? <EyeOff width="20" height="20" strokeWidth={2} /> : <Eye width="20" height="20" strokeWidth={2} />}
                </button>
              </div>
              {errors.confirmPassword && <span className="field-error" style={{ fontSize: "12px", color: "var(--shell-danger)", minHeight: "16px" }}>{errors.confirmPassword}</span>}
            </div>

            <div className="form-actions" style={{ display: "flex", justifyContent: "flex-end" }}>
              <PillButton variant="blue" type="submit" disabled={loading} loading={loading}>
                {loading ? "Changing..." : "Change Password"}
              </PillButton>
            </div>
          </form>
        </div>
      </Card>

      <style jsx>{`
        .shell-container {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .shell-input.error {
          border-color: var(--shell-danger);
        }
        .field-hint {
          font-size: 12px;
          color: var(--shell-muted);
        }
        .password-toggle:hover {
          color: var(--shell-ink);
        }
        .password-toggle:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}