"use client";

import { useState, useEffect } from "react";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Plus, Edit, Trash2, Image, Upload, X } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function BannersPage() {
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogError, setDialogError] = useState(null);
  const [formData, setFormData] = useState({
    imageKey: "",
    imageUrl: "",
    title: "",
    subtitle: "",
    linkUrl: "",
    order: 0,
    isActive: true,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: closestCenter })
  );

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await fetch("/api/admin/banners", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setBanners(data);
      } else if (res.status === 401) {
        window.location.href = "/?login=1";
      } else {
        setError("Failed to load banners");
      }
    } catch {
      setError("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = banners.findIndex((b) => b._id === active.id);
    const newIndex = banners.findIndex((b) => b._id === over.id);
    const newBanners = arrayMove(banners, oldIndex, newIndex);

    const reorderData = newBanners.map((b, i) => ({ id: b._id, order: i }));

    try {
      const res = await fetch("/api/admin/banners/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reorderData),
      });
      if (res.ok) {
        setBanners(newBanners);
      } else {
        setError("Failed to reorder banners");
      }
    } catch {
      setError("Failed to reorder banners");
    }
  };

  const openCreateDialog = () => {
    setEditingBanner(null);
    setFormData({
      imageKey: "",
      imageUrl: "",
      title: "",
      subtitle: "",
      linkUrl: "",
      order: banners.length,
      isActive: true,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const openEditDialog = (banner) => {
    setEditingBanner(banner);
    setFormData({
      imageKey: banner.imageKey || "",
      imageUrl: banner.imageUrl || "",
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      linkUrl: banner.linkUrl || "",
      order: banner.order || 0,
      isActive: banner.isActive !== false,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    setEditingBanner(null);
    setDialogError(null);
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setDialogError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDialogError("Image must be less than 5MB");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setDialogError(null);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      formDataUpload.append("prefix", "banners/");

      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      const uploadPromise = new Promise((resolve, reject) => {
        xhr.addEventListener("load", () => {
          if (xhr.status === 200) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error("Upload failed"));
          }
        });
        xhr.addEventListener("error", () => reject(new Error("Upload failed")));
        xhr.open("POST", "/api/upload");
        xhr.send(formDataUpload);
      });

      const result = await uploadPromise;
      setFormData((prev) => ({ ...prev, imageKey: result.key, imageUrl: result.url }));
    } catch {
      setDialogError("Failed to upload image");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDialogError(null);
    setDialogLoading(true);

    const url = editingBanner
      ? `/api/admin/banners/${editingBanner._id}`
      : "/api/admin/banners";
    const method = editingBanner ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(editingBanner ? "Banner updated" : "Banner created");
        closeDialog();
        fetchBanners();
      } else {
        if (res.status === 400 && data.details) {
          setDialogError(data.error);
        } else {
          setDialogError(data.error || "Failed to save banner");
        }
      }
    } catch {
      setDialogError("Failed to save banner");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleDelete = async (banner) => {
    if (!confirm(`Delete "${banner.title || "Untitled"}"?`)) return;

    try {
      const res = await fetch(`/api/admin/banners/${banner._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setSuccess("Banner deleted");
        fetchBanners();
      } else {
        setError("Failed to delete banner");
      }
    } catch {
      setError("Failed to delete banner");
    }
  };

  const handleToggleActive = async (banner) => {
    try {
      const res = await fetch(`/api/admin/banners/${banner._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: !banner.isActive }),
      });
      if (res.ok) {
        fetchBanners();
      } else {
        setError("Failed to update banner");
      }
    } catch {
      setError("Failed to update banner");
    }
  };

  const SortableBannerRow = ({ banner }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: banner._id });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <tr ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <td style={{ width: "40px", cursor: "grab" }}>
          <span className="drag-handle">⋮⋮</span>
        </td>
        <td>
          {banner.imageUrl && (
            <img src={banner.imageUrl} alt="" style={{ width: "60px", height: "34px", objectFit: "cover", borderRadius: "4px" }} />
          )}
        </td>
        <td>
          <strong>{banner.title || "Untitled"}</strong>
          {banner.subtitle && (
            <>
              <br />
              <span style={{ color: "var(--shell-muted)", fontSize: "13px" }}>{banner.subtitle}</span>
            </>
          )}
        </td>
        <td>{banner.linkUrl ? <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: "13px", color: "var(--shell-primary)" }}>{banner.linkUrl}</a> : "—"}</td>
        <td style={{ textAlign: "center" }}>{banner.order}</td>
        <td>
          <label className="toggle">
            <input
              type="checkbox"
              checked={banner.isActive}
              onChange={() => handleToggleActive(banner)}
            />
            <span className="toggle-slider"></span>
          </label>
        </td>
        <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
          <PillButton variant="gray" size="sm" onClick={() => openEditDialog(banner)} icon={<Edit width="14" height="14" strokeWidth={2} />}>
            Edit
          </PillButton>
          <PillButton variant="red" size="sm" onClick={() => handleDelete(banner)} icon={<Trash2 width="14" height="14" strokeWidth={2} />}>
            Delete
          </PillButton>
        </td>
      </tr>
    );
  };

  if (loading) {
    return (
      <div className="admin-banners">
        <PageHeader title="Banners" subtitle="Manage homepage carousel banners" />
        <Card>
          <div className="skeleton" style={{ height: "300px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-banners">
      <PageHeader
        title="Banners"
        subtitle="Manage homepage carousel banners"
      >
        <PillButton variant="blue" onClick={openCreateDialog} icon={<Plus width="16" height="16" strokeWidth={2} />}>
          Add Banner
        </PillButton>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      <Card>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="table-container">
            <table className="shell-table">
              <thead>
                <tr>
                  <th style={{ width: "40px" }}></th>
                  <th style={{ width: "80px" }}>Preview</th>
                  <th>Title / Subtitle</th>
                  <th>Link</th>
                  <th style={{ width: "80px", textAlign: "center" }}>Order</th>
                  <th style={{ width: "100px" }}>Status</th>
                  <th style={{ width: "200px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                <SortableContext
                  items={banners.map((banner) => banner._id)}
                  strategy={verticalListSortingStrategy}
                >
                  {banners.map((banner) => (
                    <SortableBannerRow key={banner._id} banner={banner} />
                  ))}
                </SortableContext>
                {banners.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">No banners yet. Click "Add Banner" to create one.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </DndContext>
      </Card>

      {showDialog && (
        <div className="dialog-overlay" onClick={closeDialog} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 id="dialog-title">{editingBanner ? "Edit Banner" : "Add Banner"}</h2>
              <button className="dialog-close" onClick={closeDialog} aria-label="Close">✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="dialog-body">
                {dialogError && <div className="shell-statusbanner rejected" style={{ marginBottom: "16px" }}>{dialogError}</div>}

                <div className="form-group">
                  <label>Image *</label>
                  <div className="image-upload-area">
                    {formData.imageUrl && (
                      <div className="image-preview">
                        <img src={formData.imageUrl} alt="Preview" />
                        <button type="button" className="remove-image" onClick={() => setFormData((p) => ({ ...p, imageKey: "", imageUrl: "" }))} aria-label="Remove image">
                          <X width="16" height="16" strokeWidth={2} />
                        </button>
                      </div>
                    )}
                    <label className="upload-label">
                      {formData.imageUrl ? "Replace Image" : "Upload Image"}
                      <Upload width="16" height="16" strokeWidth={2} style={{ marginRight: "8px" }} />
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files[0])} disabled={uploading || dialogLoading} />
                    </label>
                    {uploading && (
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    )}
                    <p className="field-hint">Max 5MB. Recommended: 1920x1080px</p>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="title">Title</label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Banner title"
                    disabled={dialogLoading}
                    className="shell-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="subtitle">Subtitle</label>
                  <input
                    type="text"
                    id="subtitle"
                    value={formData.subtitle}
                    onChange={(e) => setFormData((p) => ({ ...p, subtitle: e.target.value }))}
                    placeholder="Banner subtitle"
                    disabled={dialogLoading}
                    className="shell-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="linkUrl">Link URL (optional)</label>
                  <input
                    type="url"
                    id="linkUrl"
                    value={formData.linkUrl}
                    onChange={(e) => setFormData((p) => ({ ...p, linkUrl: e.target.value }))}
                    placeholder="https://example.com"
                    disabled={dialogLoading}
                    className="shell-input"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="order">Order</label>
                    <input
                      type="number"
                      id="order"
                      min="0"
                      value={formData.order}
                      onChange={(e) => setFormData((p) => ({ ...p, order: parseInt(e.target.value) || 0 }))}
                      disabled={dialogLoading}
                      className="shell-input"
                    />
                  </div>
                  <div className="form-group" style={{ alignItems: "flex-end" }}>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                        disabled={dialogLoading}
                      />
                      <span>Active</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="dialog-footer">
                <PillButton variant="gray" type="button" onClick={closeDialog} disabled={dialogLoading}>Cancel</PillButton>
                <PillButton variant="blue" type="submit" disabled={dialogLoading || uploading} loading={dialogLoading}>
                  {editingBanner ? "Update" : "Create"}
                </PillButton>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-banners {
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
        .table-container {
          overflow-x: auto;
        }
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
        .shell-input {
          padding: 10px 12px;
          border: 1px solid var(--shell-border);
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          background: var(--shell-card);
          color: var(--shell-ink);
        }
        .shell-input:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
        .checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; color: var(--shell-ink); }
        .image-upload-area { display: flex; flex-direction: column; gap: 12px; }
        .image-preview { position: relative; width: 200px; height: 112px; border-radius: 8px; overflow: hidden; border: 1px solid var(--shell-border); }
        .image-preview img { width: 100%; height: 100%; object-fit: cover; }
        .remove-image { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; background: rgba(0,0,0,0.6); color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 14px; }
        .remove-image:hover { background: rgba(0,0,0,0.8); }
        .upload-label { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 24px; background: var(--shell-bg); border: 2px dashed var(--shell-border); border-radius: 8px; color: var(--shell-ink); cursor: pointer; font-size: 14px; font-weight: 500; transition: border-color 0.2s; }
        .upload-label:hover { border-color: var(--shell-primary); }
        .upload-label input { display: none; }
        .progress-bar { height: 4px; background: var(--shell-border); border-radius: 2px; overflow: hidden; }
        .progress-fill { height: 100%; background: var(--shell-primary); border-radius: 2px; transition: width 0.1s ease; }
        .field-hint { font-size: 12px; color: var(--shell-muted); }
      `}</style>
    </div>
  );
}