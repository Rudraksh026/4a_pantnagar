"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { ChevronLeft, CreditCard, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function LifeMembershipPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    reference: "",
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [lifeRequest, setLifeRequest] = useState({ status: "none" });

  useEffect(() => {
    async function fetchData() {
      try {
        const [userRes, requestRes] = await Promise.all([
          fetch("/api/alumni/profile", { credentials: "include" }),
          fetch("/api/alumni/life-request", { credentials: "include" }),
        ]);

        const userData = await userRes.json();
        const requestData = await requestRes.json();

        if (userRes.ok) {
          setUser(userData.user);
        } else {
          if (userRes.status === 401 || userRes.status === 403) {
            window.location.href = "/?login=1";
          } else {
            setError(userData.error || "Failed to load profile");
          }
        }

        if (requestRes.ok) {
          setLifeRequest(requestData.lifeRequest || { status: "none" });
        }
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "reference":
        if (value && value.length > 100) newErrors.reference = "Reference must be 100 characters or less";
        else delete newErrors.reference;
        break;
      case "note":
        if (value && value.length > 300) newErrors.note = "Note must be 300 characters or less";
        else delete newErrors.note;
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

    const fieldsToValidate = [
      ["reference", formData.reference],
      ["note", formData.note],
    ];

    let allValid = true;
    fieldsToValidate.forEach(([field, value]) => {
      if (!validateField(field, value)) allValid = false;
    });

    if (!allValid) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/alumni/life-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setLifeRequest(data.lifeRequest);
        setFormData({ reference: "", note: "" });
        setSuccess("Life membership request submitted successfully. Awaiting admin review.");
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(data.error || "Failed to submit request");
      }
    } catch {
      setError("Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusContent = () => {
    const status = lifeRequest.status || "none";

    if (status === "none") {
      return null;
    }

    if (status === "requested") {
      return (
        <div className="shell-statusbanner pending">
          <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
            <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="shell-statusbanner-content">
            <div className="shell-statusbanner-title">Request Submitted</div>
            <div className="shell-statusbanner-message">
              Your life membership request is <strong>awaiting admin review</strong>.
              {lifeRequest.requestedAt && (
                <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--shell-muted)" }}>
                  Submitted: {new Date(lifeRequest.requestedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              )}
              {lifeRequest.reference && (
                <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--shell-muted)" }}>
                  Reference: {lifeRequest.reference}
                </p>
              )}
              {lifeRequest.note && (
                <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--shell-muted)" }}>
                  Note: {lifeRequest.note}
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (status === "rejected") {
      return (
        <div className="shell-statusbanner rejected">
          <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeWidth="1.5" />
            <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" strokeLinecap="round" />
            <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="shell-statusbanner-content">
            <div className="shell-statusbanner-title">Request Not Approved</div>
            <div className="shell-statusbanner-message">
              {lifeRequest.rejectionReason ? (
                <>
                  <p>Reason: {lifeRequest.rejectionReason}</p>
                  <p style={{ marginTop: "12px" }}>You may submit a new request at any time.</p>
                </>
              ) : (
                <p>Your life membership request was not approved. You may submit a new request at any time.</p>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (status === "approved") {
      return (
        <div className="shell-statusbanner approved">
          <svg className="shell-statusbanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="1.5" />
            <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="shell-statusbanner-content">
            <div className="shell-statusbanner-title">🎖️ Life Member Status Active</div>
            <div className="shell-statusbanner-message">
              Congratulations! Your life membership request has been approved.
              {lifeRequest.decidedAt && (
                <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--shell-muted)" }}>
                  Approved: {new Date(lifeRequest.decidedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              )}
              {lifeRequest.reference && (
                <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--shell-muted)" }}>
                  Life Member ID: {lifeRequest.reference}
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="shell-container">
        <PageHeader title="Life Membership" subtitle="Apply for lifetime membership" />
        <Card>
          <div className="skeleton" style={{ height: "300px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="shell-container">
        <PageHeader title="Life Membership" subtitle="Apply for lifetime membership" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  const canApply = user?.status === "approved" && user?.membershipType === "general" && (lifeRequest.status === "none" || lifeRequest.status === "rejected");
  const isLifeMember = user?.membershipType === "life";

  return (
    <div className="shell-container">
      <PageHeader title="Life Membership" subtitle="Apply for lifetime membership">
        <Link href="/dashboard">
          <PillButton variant="gray" icon={<ChevronLeft width="16" height="16" strokeWidth={2} />}>
            Back to Dashboard
          </PillButton>
        </Link>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      {getStatusContent()}

      <Card>
        <div className="shell-card-header">
          <h2 className="shell-card-title">About Life Membership</h2>
        </div>
        <div className="shell-card-body">
          <div style={{ lineHeight: "1.7", color: "var(--shell-ink)" }}>
            <p>Life Membership provides you with lifetime access to all alumni benefits, events, and resources without any annual renewal.</p>
            <h3 style={{ marginTop: "24px", marginBottom: "12px" }}>Benefits:</h3>
            <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: "2" }}>
              <li>Lifetime access to alumni portal and directory</li>
              <li>No annual membership fees</li>
              <li>Priority registration for events</li>
              <li>Exclusive life member communications</li>
              <li>Digital life member badge on your profile</li>
            </ul>
            <p style={{ marginTop: "16px", fontSize: "14px", color: "var(--shell-muted)" }}>
              <strong>Eligibility:</strong> Approved general members only. A unique Life Member ID will be assigned upon approval.
            </p>
          </div>
        </div>
      </Card>

      {isLifeMember && (
        <Card>
          <div className="shell-card-header">
            <h2 className="shell-card-title">Your Life Member Status</h2>
          </div>
          <div className="shell-card-body">
            <div className="shell-membershipbadge life" style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <span className="shell-membershipbadge-icon">🎖️</span>
              <span>Life Member</span>
            </div>
            <div className="shell-membershipbadge-details">
              {lifeRequest.reference && (
                <div className="shell-membershipbadge-detail">
                  <span className="label">Life Member ID</span>
                  <span className="value">{lifeRequest.reference}</span>
                </div>
              )}
              {lifeRequest.decidedAt && (
                <div className="shell-membershipbadge-detail">
                  <span className="label">Approved On</span>
                  <span className="value">{new Date(lifeRequest.decidedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {canApply && (
        <Card>
          <div className="shell-card-header">
            <h2 className="shell-card-title">Submit Life Membership Request</h2>
          </div>
          <div className="shell-card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="reference" style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "var(--shell-ink)", marginBottom: "6px" }}>
                  Payment/Receipt Reference (optional)
                </label>
                <input
                  type="text"
                  id="reference"
                  value={formData.reference}
                  onChange={(e) => handleChange("reference", e.target.value)}
                  placeholder="Enter payment or receipt reference"
                  maxLength={100}
                  className={`shell-input ${errors.reference ? "error" : ""}`}
                />
                {errors.reference && <span className="field-error" style={{ fontSize: "12px", color: "var(--shell-danger)", minHeight: "16px", display: "block", marginTop: "4px" }}>{errors.reference}</span>}
                <p className="field-hint" style={{ fontSize: "12px", color: "var(--shell-muted)", marginTop: "4px" }}>
                  If you have already made a payment, please provide the reference number here.
                </p>
              </div>

              <div className="form-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="note" style={{ display: "block", fontSize: "13px", fontWeight: "500", color: "var(--shell-ink)", marginBottom: "6px" }}>
                  Additional Note (optional)
                </label>
                <textarea
                  id="note"
                  value={formData.note}
                  onChange={(e) => handleChange("note", e.target.value)}
                  placeholder="Any additional information for the admin..."
                  maxLength={300}
                  rows={3}
                  className={`shell-textarea ${errors.note ? "error" : ""}`}
                />
                {errors.note && <span className="field-error" style={{ fontSize: "12px", color: "var(--shell-danger)", minHeight: "16px", display: "block", marginTop: "4px" }}>{errors.note}</span>}
                <p className="field-hint" style={{ fontSize: "12px", color: "var(--shell-muted)", marginTop: "4px" }}>
                  {formData.note.length}/300 characters
                </p>
              </div>

              <div className="form-actions" style={{ display: "flex", justifyContent: "flex-end" }}>
                <PillButton variant="blue" type="submit" disabled={submitting} loading={submitting} icon={<CreditCard width="16" height="16" strokeWidth={2} />}>
                  {submitting ? "Submitting..." : "Submit Request"}
                </PillButton>
              </div>
            </form>
          </div>
        </Card>
      )}

      {(lifeRequest.status === "rejected" || lifeRequest.status === "none") && !isLifeMember && !canApply && user?.status !== "approved" && (
        <Card>
          <div className="shell-card-header">
            <h2 className="shell-card-title">Not Eligible</h2>
          </div>
          <div className="shell-card-body">
            <div className="shell-statusbanner pending">
              <div className="shell-statusbanner-content">
                <div className="shell-statusbanner-title">Approval Required</div>
                <div className="shell-statusbanner-message">
                  You must be an approved general member to apply for life membership.
                  {user?.status === "pending" && <p style={{ marginTop: "8px" }}>Your account is currently pending admin approval.</p>}
                  {user?.status === "rejected" && <p style={{ marginTop: "8px" }}>Your registration was not approved. Please contact the alumni association.</p>}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      <style jsx>{`
        .shell-container {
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
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .shell-input.error,
        .shell-textarea.error {
          border-color: var(--shell-danger);
        }
        .field-hint {
          font-size: 12px;
          color: var(--shell-muted);
          margin-top: 4px;
        }
        .field-error {
          font-size: 12px;
          color: var(--shell-danger);
          min-height: 16px;
        }
        .shell-membershipbadge {
          display: inline-flex;
          align-items: center;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
        }
        .shell-membershipbadge.life {
          background: #fef3c7;
          color: #92400e;
        }
        .shell-membershipbadge.general {
          background: #e5e7eb;
          color: #374151;
        }
        .shell-membershipbadge-icon {
          font-size: 16px;
        }
        .shell-membershipbadge-details {
          marginTop: 16px;
        }
        .shell-membershipbadge-detail {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          padding: 8px 0;
          border-bottom: 1px solid var(--shell-border);
        }
        .shell-membershipbadge-detail:last-child {
          border-bottom: none;
        }
        .label { color: var(--shell-muted); }
        .value { font-weight: 600; color: var(--shell-ink); }
      `}</style>
    </div>
  );
}