"use client";

import { useEffect, useState } from "react";

export default function AlumniDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "48px 24px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: "48px 24px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <h1 style={{ fontSize: "clamp(28px, 4vw, 36px)", marginBottom: "16px" }}>Please log in</h1>
        <p style={{ color: "#666", lineHeight: 1.6, marginBottom: "24px" }}>
          You need to be logged in to access the alumni dashboard.
        </p>
        <a href="/?login=1" className="btn">Login</a>
      </div>
    );
  }

  let statusMessage = "";
  let statusColor = "#666";

  if (user.status === "pending") {
    statusMessage = "Your registration is awaiting admin approval.";
    statusColor = "#e67e22";
  } else if (user.status === "rejected") {
    statusMessage = user.rejectionReason
      ? `Your registration was not approved. Reason: ${user.rejectionReason}`
      : "Your registration was not approved. Please contact the admin for details.";
    statusColor = "#e74c3c";
  } else if (user.status === "approved") {
    statusMessage = "Welcome to your alumni dashboard!";
    statusColor = "#27ae60";
  }

  return (
    <div style={{ padding: "48px 24px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "clamp(28px, 4vw, 36px)", marginBottom: "8px" }}>
        {user.name}
      </h1>
      <p style={{ color: "#999", marginBottom: "24px" }}>{user.email}</p>
      <p style={{ color: statusColor, fontWeight: 600, marginBottom: "24px" }}>{statusMessage}</p>
      <p style={{ color: "#666", lineHeight: 1.6 }}>
        {user.membershipType === "life" ? "Life Member" : "General Member"} • Batch {user.batch || "N/A"}
      </p>
      <p style={{ marginTop: "24px", color: "#999", fontSize: "14px" }}>
        Full dashboard coming in Phase 4
      </p>
    </div>
  );
}