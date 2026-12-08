"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Plus, Edit, Copy, Trash2, ChevronDown, ExternalLink } from "lucide-react";
import "../../components/dashboard/shell.css";

const TiptapEditor = dynamic(() => import("@/app/components/admin/TiptapEditor"), { ssr: false });

export default function PagesPage() {
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogError, setDialogError] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    seoTitle: "",
    seoDescription: "",
    isPublished: false,
    order: 0,
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await fetch("/api/admin/pages", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setPages(data);
      } else if (res.status === 401) {
        window.location.href = "/?login=1";
      } else {
        setError("Failed to load pages");
      }
    } catch {
      setError("Failed to load pages");
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingPage(null);
    setFormData({
      title: "",
      slug: "",
      content: "",
      seoTitle: "",
      seoDescription: "",
      isPublished: false,
      order: pages.length,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const openEditDialog = (page) => {
    setEditingPage(page);
    setFormData({
      title: page.title,
      slug: page.slug,
      content: page.content || "",
      seoTitle: page.seoTitle || "",
      seoDescription: page.seoDescription || "",
      isPublished: page.isPublished,
      order: page.order,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    setEditingPage(null);
    setDialogError(null);
  };

  const handleContentChange = (content) => {
    setFormData((prev) => ({ ...prev, content }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDialogError(null);
    setDialogLoading(true);

    const submitData = { ...formData };
    if (!submitData.slug && submitData.title) {
      submitData.slug = submitData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }

    const url = editingPage
      ? `/api/admin/pages/${editingPage._id}`
      : "/api/admin/pages";
    const method = editingPage ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(submitData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(editingPage ? "Page updated" : "Page created");
        closeDialog();
        fetchPages();
      } else {
        if (res.status === 400 && data.details) {
          const fieldErrors = {};
          Object.keys(data.details).forEach((key) => {
            if (data.details[key].length > 0) fieldErrors[key] = data.details[key][0];
          });
          setDialogError(data.error);
        } else {
          setDialogError(data.error || "Failed to save page");
        }
      }
    } catch {
      setDialogError("Failed to save page");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleDelete = async (page) => {
    if (!confirm(`Delete "${page.title}"? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/admin/pages/${page._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setSuccess("Page deleted");
        fetchPages();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete page");
      }
    } catch {
      setError("Failed to delete page");
    }
  };

  const handleTogglePublished = async (page) => {
    try {
      const res = await fetch(`/api/admin/pages/${page._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPublished: !page.isPublished }),
      });
      if (res.ok) {
        fetchPages();
      } else {
        setError("Failed to update page");
      }
    } catch {
      setError("Failed to update page");
    }
  };

  const handleDuplicate = async (page) => {
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: `${page.title} (Copy)`,
          slug: `${page.slug}-copy`,
          content: page.content,
          seoTitle: page.seoTitle,
          seoDescription: page.seoDescription,
          isPublished: false,
          order: page.order + 1,
        }),
      });
      if (res.ok) {
        setSuccess("Page duplicated");
        fetchPages();
      } else {
        setError("Failed to duplicate page");
      }
    } catch {
      setError("Failed to duplicate page");
    }
  };

  const slugify = (text) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  if (loading) {
    return (
      <div className="admin-pages">
        <PageHeader title="Pages" subtitle="Manage site pages and content" />
        <Card>
          <div className="skeleton" style={{ height: "300px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-pages">
      <PageHeader
        title="Pages"
        subtitle="Manage site pages and content"
      >
        <PillButton variant="blue" onClick={openCreateDialog} icon={<Plus width="16" height="16" strokeWidth={2} />}>
          Add Page
        </PillButton>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      <Card>
        <div className="table-container">
          <table className="shell-table">
            <thead>
              <tr>
                <th style={{ width: "60px" }}></th>
                <th>Title</th>
                <th style={{ width: "200px" }}>Slug</th>
                <th style={{ width: "120px" }}>Status</th>
                <th style={{ width: "80px", textAlign: "center" }}>Order</th>
                <th style={{ width: "220px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page._id}>
                  <td>
                    <span className="drag-handle">⋮⋮</span>
                  </td>
                  <td>
                    <strong>{page.title}</strong>
                    {page.seoTitle && (
                      <div style={{ fontSize: "12px", color: "var(--shell-muted)", marginTop: "4px" }}>
                        SEO: {page.seoTitle}
                      </div>
                    )}
                  </td>
                  <td>
                    <code style={{ fontSize: "13px" }}>{page.slug}</code>
                  </td>
                  <td>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={page.isPublished}
                        onChange={() => handleTogglePublished(page)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span style={{ marginLeft: "8px", fontSize: "13px", color: page.isPublished ? "var(--shell-success)" : "var(--shell-muted)" }}>
                      {page.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td style={{ textAlign: "center" }}>{page.order}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <PillButton variant="gray" size="sm" onClick={() => openEditDialog(page)} icon={<Edit width="14" height="14" strokeWidth={2} />}>
                      Edit
                    </PillButton>
                    <PillButton variant="gray" size="sm" onClick={() => handleDuplicate(page)} icon={<Copy width="14" height="14" strokeWidth={2} />}>
                      Duplicate
                    </PillButton>
                    <PillButton variant="red" size="sm" onClick={() => handleDelete(page)} icon={<Trash2 width="14" height="14" strokeWidth={2} />}>
                      Delete
                    </PillButton>
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-state">No pages yet. Click "Add Page" to create one.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showDialog && (
        <div className="dialog-overlay" onClick={closeDialog} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
          <div className="dialog dialog-large" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 id="dialog-title">{editingPage ? "Edit Page" : "Add Page"}</h2>
              <button className="dialog-close" onClick={closeDialog} aria-label="Close">✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="dialog-body">
                {dialogError && <div className="shell-statusbanner rejected" style={{ marginBottom: "16px" }}>{dialogError}</div>}

                <div className="form-group">
                  <label htmlFor="title">Title *</label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData((prev) => ({ ...prev, title: value }));
                      if (!formData.slug || editingPage === null) {
                        setFormData((prev) => ({ ...prev, slug: slugify(value) }));
                      }
                    }}
                    placeholder="Page title"
                    disabled={dialogLoading}
                    className="shell-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="slug">Slug *</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ color: "var(--shell-muted)", padding: "10px 12px", background: "var(--shell-bg)", borderRadius: "8px 0 0 8px", border: "1px solid var(--shell-border)", borderRight: "none" }}>
                      /{editingPage ? "" : "page/"}
                    </span>
                    <input
                      type="text"
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") }))}
                      placeholder="page-slug"
                      style={{ borderRadius: "0 8px 8px 0", flex: 1 }}
                      disabled={dialogLoading}
                      className="shell-input"
                    />
                  </div>
                  <p className="field-hint">Lowercase, alphanumeric and hyphens only. Reserved: admin, dashboard, api, auth, login, register, logout, settings, profile, changepassword, alumni, banners, navigation, pages, news, events, gallery, videos</p>
                </div>

                <div className="form-group" style={{ flex: 1, minHeight: "400px" }}>
                  <label>Content</label>
                  <TiptapEditor content={formData.content} onChange={handleContentChange} disabled={dialogLoading} />
                </div>

                <details className="seo-section">
                  <summary>SEO Settings</summary>
                  <div className="form-group">
                    <label htmlFor="seoTitle">SEO Title</label>
                    <input
                      type="text"
                      id="seoTitle"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      placeholder="Search engine title (max 70 chars)"
                      maxLength={70}
                      disabled={dialogLoading}
                      className="shell-input"
                    />
                    <p className="field-hint">{formData.seoTitle.length}/70 characters</p>
                  </div>
                  <div className="form-group">
                    <label htmlFor="seoDescription">SEO Description</label>
                    <textarea
                      id="seoDescription"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData((prev) => ({ ...prev, seoDescription: e.target.value }))}
                      placeholder="Search engine description (max 160 chars)"
                      maxLength={160}
                      rows={3}
                      disabled={dialogLoading}
                      className="shell-textarea"
                    />
                    <p className="field-hint">{formData.seoDescription.length}/160 characters</p>
                  </div>
                </details>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="order">Order</label>
                    <input
                      type="number"
                      id="order"
                      min="0"
                      value={formData.order}
                      onChange={(e) => setFormData((prev) => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                      disabled={dialogLoading}
                      className="shell-input"
                    />
                  </div>
                  <div className="form-group" style={{ alignItems: "flex-end" }}>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.isPublished}
                        onChange={(e) => setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))}
                        disabled={dialogLoading}
                      />
                      <span>Published</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="dialog-footer">
                <PillButton variant="gray" type="button" onClick={closeDialog} disabled={dialogLoading}>Cancel</PillButton>
                <PillButton variant="blue" type="submit" disabled={dialogLoading} loading={dialogLoading}>
                  {editingPage ? "Update" : "Create"}
                </PillButton>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-pages {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .drag-handle {
          cursor: grab;
          color: var(--shell-muted);
          padding: 4px;
        }
        .drag-handle:active { cursor: grabbing; }
        .toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }
        .toggle input { display: none; }
        .toggle-slider {
          position: absolute;
          inset: 0;
          background: var(--shell-border);
          border-radius: 24px;
          transition: background 0.2s;
        }
        .toggle-slider::before {
          content: "";
          position: absolute;
          left: 2px;
          top: 2px;
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        }
        .toggle input:checked + .toggle-slider { background: var(--shell-primary); }
        .toggle input:checked + .toggle-slider::before { transform: translateX(20px); }
        .shell-table {
          width: 100%;
          border-collapse: collapse;
        }
        .shell-table th,
        .shell-table td {
          padding: 16px 24px;
          text-align: left;
          border-bottom: 1px solid var(--shell-border);
          font-size: 14px;
        }
        .shell-table th {
          background: var(--shell-bg);
          font-weight: 600;
          color: var(--shell-ink);
          white-space: nowrap;
        }
        .shell-table tr:last-child td {
          border-bottom: none;
        }
        .shell-table tr:hover td {
          background: var(--shell-bg);
        }
        .empty-state {
          text-align: center;
          color: var(--shell-muted);
          padding: 48px !important;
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
        .dialog-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          z-index: 1000;
        }
        .dialog {
          background: var(--shell-card);
          border-radius: 12px;
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }
        .dialog-large { max-width: 900px; }
        .dialog-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--shell-border);
        }
        .dialog-header h2 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
        }
        .dialog-close {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: var(--shell-muted);
          padding: 4px;
        }
        .dialog-close:hover { color: var(--shell-ink); }
        .dialog-body { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
        .dialog-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid var(--shell-border);
        }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-size: 13px; font-weight: 500; color: var(--shell-ink); }
        .shell-input,
        .shell-textarea {
          padding: 10px 12px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-input:focus,
        .shell-textarea:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
        .checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; color: var(--shell-ink); }
        .field-hint { font-size: 12px; color: var(--shell-muted); }
        .seo-section { border-top: 1px solid var(--shell-border); padding-top: 20px; }
        .seo-section summary { cursor: pointer; font-weight: 600; color: var(--shell-ink); padding: 8px 0; }
      `}</style>
    </div>
  );
}