"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { PageHeader, Card } from "../../components/dashboard/Card";
import { Search, ChevronLeft, ChevronRight, Filter, X, ExternalLink, Mail, Phone, Award } from "lucide-react";
import { mediaUrl, getInitials } from "@/lib/media";
import "../../components/dashboard/shell.css";

const BATCH_OPTIONS = Array.from({ length: 30 }, (_, i) => {
  const year = new Date().getFullYear() - i;
  return { value: String(year), label: String(year) };
});

export default function MembersPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 24, total: 0, pages: 0 });
  const [filters, setFilters] = useState({
    q: "",
    batch: "",
    branch: "",
    lifeOnly: false,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/alumni/profile", { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
      } else {
        if (res.status === 401 || res.status === 403) {
          window.location.href = "/?login=1";
        } else {
          setError(data.error || "Failed to load profile");
        }
      }
    } catch {
      setError("Failed to load profile");
    }
  }, []);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (filters.q) params.set("q", filters.q);
      if (filters.batch) params.set("batch", filters.batch);
      if (filters.branch) params.set("branch", filters.branch);
      if (filters.lifeOnly) params.set("lifeOnly", "true");

      const res = await fetch(`/api/alumni/members?${params}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setMembers(data.items || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          pages: data.pages || 0,
        }));
      } else {
        setError(data.error || "Failed to load members");
      }
    } catch (err) {
      setError("Failed to load members");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const clearFilters = () => {
    setFilters({ q: "", batch: "", branch: "", lifeOnly: false });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const openMemberDetail = async (member) => {
    setSelectedMember(member);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/alumni/members/${member._id}`, { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setSelectedMember(data.member);
      }
    } catch {
      // Keep the basic member data
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedMember(null);
  };

  const hasActiveFilters = filters.q || filters.batch || filters.branch || filters.lifeOnly;

  if (loading && members.length === 0) {
    return (
      <div className="shell-container">
        <PageHeader title="Members Directory" subtitle="Browse alumni members" />
        <Card>
          <div className="skeleton" style={{ height: "400px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="shell-container">
        <PageHeader title="Members Directory" subtitle="Browse alumni members" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  // Check if user is approved
  if (user && user.status !== "approved") {
    return (
      <div className="shell-container">
        <PageHeader title="Members Directory" subtitle="Browse alumni members" />
        <Card>
          <div className="shell-statusbanner pending">
            <div className="shell-statusbanner-content">
              <div className="shell-statusbanner-title">Available After Approval</div>
              <div className="shell-statusbanner-message">
                The members directory is only accessible to approved alumni members.
                {user.status === "pending" && <p style={{ marginTop: "8px" }}>Your account is currently pending admin approval.</p>}
                {user.status === "rejected" && <p style={{ marginTop: "8px" }}>Your registration was not approved. Please contact the alumni association.</p>}
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const getBranchOptions = useMemo(() => {
    const branches = new Set(members.map(m => m.branch).filter(Boolean));
    return Array.from(branches).sort().map(b => ({ value: b, label: b }));
  }, [members]);

  return (
    <div className="shell-container">
      <PageHeader title="Members Directory" subtitle={`${pagination.total} members`} />

      {error && <div className="shell-statusbanner rejected">{error}</div>}

      {/* Filters */}
      <Card>
        <div className="filters-header">
          <div className="filter-group search-group">
            <div className="shell-search-input">
              <Search className="shell-search-icon" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search name, company, or city..."
                value={filters.q}
                onChange={(e) => handleFilterChange("q", e.target.value)}
                aria-label="Search members"
              />
            </div>
          </div>
          <div className="filter-group">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`shell-pillbtn ${hasActiveFilters ? "blue" : "gray"} ${showFilters ? "active" : ""}`}
            >
              <Filter width="16" height="16" strokeWidth={2} />
              <span>Filters</span>
              {hasActiveFilters && <span className="filter-badge">{[filters.batch, filters.branch, filters.lifeOnly].filter(Boolean).length}</span>}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filters-expanded">
            <div className="filter-row">
              <div className="filter-group">
                <select value={filters.batch} onChange={(e) => handleFilterChange("batch", e.target.value)} className="shell-select">
                  <option value="">All Batches</option>
                  {BATCH_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <select value={filters.branch} onChange={(e) => handleFilterChange("branch", e.target.value)} className="shell-select">
                  <option value="">All Branches</option>
                  {getBranchOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="filter-group" style={{ display: "flex", alignItems: "flex-end" }}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.lifeOnly}
                    onChange={(e) => handleFilterChange("lifeOnly", e.target.checked)}
                  />
                  <span>Life Members Only</span>
                </label>
              </div>
            </div>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="shell-pillbtn gray sm">
                <X width="14" height="14" strokeWidth={2} />
                Clear Filters
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Members Grid */}
      <Card>
        {members.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <h3 className="empty-title">No Members Found</h3>
            <p className="empty-text">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <div className="members-grid">
              {members.map((member) => (
                <div key={member._id} className="member-card" onClick={() => openMemberDetail(member)}>
                  <div className="member-avatar">
                    {member.profile?.photoKey ? (
                      <img src={mediaUrl(member.profile.photoKey)} alt={member.name} />
                    ) : (
                      <span>{getInitials(member.name)}</span>
                    )}
                    {member.membershipType === "life" && (
                      <span className="life-badge">🎖️</span>
                    )}
                  </div>
                  <div className="member-info">
                    <h3 className="member-name">{member.name}</h3>
                    <p className="member-meta">
                      {member.batch && `Batch ${member.batch}`}
                      {member.batch && member.branch && " • "}
                      {member.branch}
                    </p>
                    {member.profile?.company && (
                      <p className="member-company">{member.profile.company}</p>
                    )}
                    {member.profile?.designation && (
                      <p className="member-designation">{member.profile.designation}</p>
                    )}
                    <p className="member-location">
                      {member.profile?.city}
                      {member.profile?.city && member.profile?.country && ", "}
                      {member.profile?.country}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="shell-pillbtn gray sm"
                >
                  <ChevronLeft width="14" height="14" strokeWidth={2} />
                  Previous
                </button>
                <span className="pagination-info">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="shell-pillbtn gray sm"
                >
                  Next
                  <ChevronRight width="14" height="14" strokeWidth={2} />
                </button>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Member Detail Drawer */}
      {selectedMember && (
        <div className="drawer-overlay" onClick={closeDetail}>
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>{selectedMember.name}</h2>
              <button onClick={closeDetail} className="drawer-close" aria-label="Close">
                <X width="20" height="20" strokeWidth={2} />
              </button>
            </div>
            {detailLoading ? (
              <div className="drawer-loading">Loading...</div>
            ) : (
              <div className="drawer-content">
                <div className="drawer-avatar-section">
                  <div className="drawer-avatar">
                    {selectedMember.profile?.photoKey ? (
                      <img src={mediaUrl(selectedMember.profile.photoKey)} alt={selectedMember.name} />
                    ) : (
                      <span>{getInitials(selectedMember.name)}</span>
                    )}
                  </div>
                  {selectedMember.membershipType === "life" && (
                    <span className="drawer-life-badge">🎖️ Life Member</span>
                  )}
                </div>

                <div className="drawer-fields">
                  {selectedMember.batch && (
                    <div className="drawer-field">
                      <span className="drawer-label">Batch</span>
                      <span className="drawer-value">{selectedMember.batch}</span>
                    </div>
                  )}
                  {selectedMember.branch && (
                    <div className="drawer-field">
                      <span className="drawer-label">Branch</span>
                      <span className="drawer-value">{selectedMember.branch}</span>
                    </div>
                  )}
                  {selectedMember.course && (
                    <div className="drawer-field">
                      <span className="drawer-label">Course</span>
                      <span className="drawer-value">{selectedMember.course}</span>
                    </div>
                  )}
                  {selectedMember.profile?.company && (
                    <div className="drawer-field">
                      <span className="drawer-label">Company</span>
                      <span className="drawer-value">{selectedMember.profile.company}</span>
                    </div>
                  )}
                  {selectedMember.profile?.designation && (
                    <div className="drawer-field">
                      <span className="drawer-label">Designation</span>
                      <span className="drawer-value">{selectedMember.profile.designation}</span>
                    </div>
                  )}
                  {selectedMember.profile?.city && (
                    <div className="drawer-field">
                      <span className="drawer-label">City</span>
                      <span className="drawer-value">{selectedMember.profile.city}</span>
                    </div>
                  )}
                  {selectedMember.profile?.country && (
                    <div className="drawer-field">
                      <span className="drawer-label">Country</span>
                      <span className="drawer-value">{selectedMember.profile.country}</span>
                    </div>
                  )}
                  {selectedMember.profile?.linkedin && (
                    <div className="drawer-field">
                      <span className="drawer-label">LinkedIn</span>
                      <a href={selectedMember.profile.linkedin} target="_blank" rel="noopener noreferrer" className="drawer-link">
                        <ExternalLink width="16" height="16" strokeWidth={2} />
                        View Profile
                      </a>
                    </div>
                  )}
                  {selectedMember.profile?.showContact && (
                    <>
                      {selectedMember.email && (
                        <div className="drawer-field">
                          <span className="drawer-label">Email</span>
                          <a href={`mailto:${selectedMember.email}`} className="drawer-link">
                            <Mail width="16" height="16" strokeWidth={2} />
                            {selectedMember.email}
                          </a>
                        </div>
                      )}
                      {selectedMember.phone && (
                        <div className="drawer-field">
                          <span className="drawer-label">Phone</span>
                          <a href={`tel:${selectedMember.phone}`} className="drawer-link">
                            <Phone width="16" height="16" strokeWidth={2} />
                            {selectedMember.phone}
                          </a>
                        </div>
                      )}
                    </>
                  )}
                  {selectedMember.membershipType === "life" && selectedMember.lifeMemberId && (
                    <div className="drawer-field">
                      <span className="drawer-label">Life Member ID</span>
                      <span className="drawer-value">{selectedMember.lifeMemberId}</span>
                    </div>
                  )}
                  {selectedMember.membershipType === "life" && selectedMember.lifeMemberSince && (
                    <div className="drawer-field">
                      <span className="drawer-label">Life Member Since</span>
                      <span className="drawer-value">{new Date(selectedMember.lifeMemberSince).getFullYear()}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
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
        .filters-header {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          align-items: center;
          padding: 16px;
        }
        .filter-group {
          flex: 1;
          min-width: 180px;
        }
        .search-group {
          flex: 2;
          min-width: 280px;
        }
        .shell-search-input {
          position: relative;
          width: 100%;
        }
        .shell-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          height: 18px;
          stroke-width: 2;
          color: var(--shell-muted);
          pointer-events: none;
        }
        .shell-search-input input {
          width: 100%;
          padding: 10px 14px 10px 40px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-search-input input:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .shell-select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-select:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .filters-expanded {
          padding: 0 16px 16px;
          border-top: 1px solid var(--shell-border);
          margin-top: 8px;
        }
        .filter-row {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          align-items: flex-end;
          margin-bottom: 12px;
        }
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          cursor: pointer;
        }
        .filter-badge {
          background: var(--shell-primary);
          color: white;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 10px;
          margin-left: 6px;
        }
        .members-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
          padding: 16px;
        }
        .member-card {
          background: var(--shell-card);
          border: 1px solid var(--shell-border);
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          gap: 16px;
        }
        .member-card:hover {
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          border-color: var(--shell-primary);
        }
        .member-avatar {
          position: relative;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: var(--shell-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 600;
          flex-shrink: 0;
          overflow: hidden;
        }
        .member-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .life-badge {
          position: absolute;
          bottom: -4px;
          right: -4px;
          background: white;
          border-radius: 50%;
          padding: 2px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          font-size: 14px;
        }
        .member-info {
          flex: 1;
          min-width: 0;
        }
        .member-name {
          margin: 0 0 4px;
          font-size: 16px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .member-meta {
          margin: 0 0 8px;
          font-size: 13px;
          color: var(--shell-muted);
        }
        .member-company {
          margin: 0 0 4px;
          font-size: 14px;
          font-weight: 500;
          color: var(--shell-ink);
        }
        .member-designation {
          margin: 0 0 4px;
          font-size: 13px;
          color: var(--shell-muted);
        }
        .member-location {
          margin: 0;
          font-size: 12px;
          color: var(--shell-muted);
        }
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          text-align: center;
          color: var(--shell-muted);
        }
        .empty-icon {
          width: 64px;
          height: 64px;
          margin-bottom: 16px;
          opacity: 0.5;
        }
        .empty-title {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .empty-text {
          margin: 0;
          font-size: 14px;
        }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 16px;
          border-top: 1px solid var(--shell-border);
        }
        .pagination-info {
          color: var(--shell-muted);
          font-size: 14px;
        }

        /* Drawer */
        .drawer-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          z-index: 100;
          display: flex;
          justify-content: flex-end;
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .drawer {
          width: 100%;
          max-width: 480px;
          height: 100%;
          background: var(--shell-card);
          border-left: 1px solid var(--shell-border);
          display: flex;
          flex-direction: column;
          animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--shell-border);
        }
        .drawer-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }
        .drawer-close {
          background: none;
          border: none;
          padding: 8px;
          border-radius: 8px;
          color: var(--shell-muted);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .drawer-close:hover {
          background: var(--shell-bg);
          color: var(--shell-ink);
        }
        .drawer-loading {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--shell-muted);
        }
        .drawer-content {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
        }
        .drawer-avatar-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--shell-border);
        }
        .drawer-avatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: var(--shell-primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: 600;
          overflow: hidden;
        }
        .drawer-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .drawer-life-badge {
          background: #fef3c7;
          color: #92400e;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
        }
        .drawer-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .drawer-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .drawer-label {
          font-size: 12px;
          font-weight: 500;
          color: var(--shell-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .drawer-value {
          font-size: 14px;
          color: var(--shell-ink);
        }
        .drawer-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--shell-primary);
          text-decoration: none;
          font-size: 14px;
        }
        .drawer-link:hover {
          text-decoration: underline;
        }

        @media (max-width: 600px) {
          .members-grid {
            grid-template-columns: 1fr;
          }
          .drawer {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}