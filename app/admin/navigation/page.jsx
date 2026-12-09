"use client";

import { useState, useEffect } from "react";
import { SortableContext, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { PageHeader, Card, PillButton } from "../../components/dashboard/Card";
import { Plus, Edit, Trash2, ChevronRight, ChevronDown, Link2, FileText, Hash } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function NavigationPage() {
  const [loading, setLoading] = useState(true);
  const [navItems, setNavItems] = useState([]);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogError, setDialogError] = useState(null);
  const [formData, setFormData] = useState({
    label: "",
    type: "page",
    pageId: "",
    url: "",
    parentId: "",
    order: 0,
    isVisible: true,
    openInNewTab: false,
  });
  const [expandedItems, setExpandedItems] = useState(new Set());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: closestCenter })
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [navRes, pagesRes] = await Promise.all([
        fetch("/api/admin/navigation", { credentials: "include" }),
        fetch("/api/admin/pages?published=true", { credentials: "include" }),
      ]);
      if (navRes.ok && pagesRes.ok) {
        const [navData, pagesData] = await Promise.all([navRes.json(), pagesRes.json()]);
        setNavItems(navData);
        setPages(pagesData);
      } else if (navRes.status === 401) {
        window.location.href = "/?login=1";
      } else {
        setError("Failed to load data");
      }
    } catch {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const buildTree = (items, parentId = null) => {
    return items
      .filter((item) => (item.parentId || null) === parentId)
      .sort((a, b) => a.order - b.order)
      .map((item) => ({
        ...item,
        children: buildTree(items, item._id),
      }));
  };

  const tree = buildTree(navItems);
  const sortableItemIds = getVisibleNavItemIds(tree, expandedItems);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const flatItems = flattenTree(tree);
    const activeItem = flatItems.find((i) => i._id === active.id);
    const overItem = flatItems.find((i) => i._id === over.id);

    if (!activeItem || !overItem) return;

    const newFlatItems = [...flatItems];
    const activeIndex = newFlatItems.findIndex((i) => i._id === active.id);
    const overIndex = newFlatItems.findIndex((i) => i._id === over.id);

    const [moved] = newFlatItems.splice(activeIndex, 1);
    newFlatItems.splice(overIndex, 0, moved);

    const reorderData = newFlatItems.map((item, index) => ({
      id: item._id,
      order: index,
      parentId: item.parentId || null,
    }));

    try {
      const res = await fetch("/api/admin/navigation/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reorderData),
      });
      if (res.ok) {
        fetchData();
      } else {
        setError("Failed to reorder navigation");
      }
    } catch {
      setError("Failed to reorder navigation");
    }
  };

  const flattenTree = (tree, parentId = null, result = []) => {
    tree.forEach((item) => {
      result.push({ ...item, parentId });
      if (item.children && item.children.length > 0) {
        flattenTree(item.children, item._id, result);
      }
    });
    return result;
  };

  const openCreateDialog = (parentId = "") => {
    setEditingItem(null);
    setFormData({
      label: "",
      type: "page",
      pageId: "",
      url: "",
      parentId,
      order: navItems.filter((i) => i.parentId === parentId).length,
      isVisible: true,
      openInNewTab: false,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const openEditDialog = (item) => {
    setEditingItem(item);
    setFormData({
      label: item.label,
      type: item.type,
      pageId: item.pageId || "",
      url: item.url || "",
      parentId: item.parentId || "",
      order: item.order,
      isVisible: item.isVisible,
      openInNewTab: item.openInNewTab,
    });
    setDialogError(null);
    setShowDialog(true);
  };

  const closeDialog = () => {
    setShowDialog(false);
    setEditingItem(null);
    setDialogError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDialogError(null);
    setDialogLoading(true);

    const submitData = { ...formData };
    if (submitData.type !== "page") submitData.pageId = "";
    if (submitData.type !== "external" && submitData.type !== "anchor") submitData.url = "";
    if (!submitData.parentId) submitData.parentId = null;

    const url = editingItem
      ? `/api/admin/navigation/${editingItem._id}`
      : "/api/admin/navigation";
    const method = editingItem ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(submitData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(editingItem ? "Navigation item updated" : "Navigation item created");
        closeDialog();
        fetchData();
      } else {
        if (res.status === 400 && data.details) {
          setDialogError(data.error);
        } else {
          setDialogError(data.error || "Failed to save navigation item");
        }
      }
    } catch {
      setDialogError("Failed to save navigation item");
    } finally {
      setDialogLoading(false);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Delete "${item.label}"?`)) return;

    try {
      const res = await fetch(`/api/admin/navigation/${item._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setSuccess("Navigation item deleted");
        fetchData();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete navigation item");
      }
    } catch {
      setError("Failed to delete navigation item");
    }
  };

  const handleToggleVisible = async (item) => {
    try {
      const res = await fetch(`/api/admin/navigation/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isVisible: !item.isVisible }),
      });
      if (res.ok) {
        fetchData();
      } else {
        setError("Failed to update navigation item");
      }
    } catch {
      setError("Failed to update navigation item");
    }
  };

  const toggleExpanded = (id) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderTree = (items, depth = 0) => {
    return items.map((item) => (
      <SortableNavItem
        key={item._id}
        item={item}
        depth={depth}
        pages={pages}
        expanded={expandedItems.has(item._id)}
        onToggleExpanded={toggleExpanded}
        onEdit={openEditDialog}
        onDelete={handleDelete}
        onToggleVisible={handleToggleVisible}
        onAddChild={() => openCreateDialog(item._id)}
      />
    ));
  };

  if (loading) {
    return (
      <div className="admin-navigation">
        <PageHeader title="Navigation" subtitle="Manage site navigation menus" />
        <Card>
          <div className="skeleton" style={{ height: "300px", borderRadius: "var(--shell-radius)" }} />
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-navigation">
      <PageHeader
        title="Navigation"
        subtitle="Manage site navigation menus"
      >
        <PillButton variant="blue" onClick={() => openCreateDialog()} icon={<Plus width="16" height="16" strokeWidth={2} />}>
          Add Menu Item
        </PillButton>
      </PageHeader>

      {error && <div className="shell-statusbanner rejected">{error}</div>}
      {success && <div className="shell-statusbanner approved">{success}</div>}

      <Card>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="nav-tree-table-wrapper">
            <table className="shell-table nav-tree-table">
              <thead>
                <tr>
                  <th style={{ width: "40px" }}></th>
                  <th>Label</th>
                  <th style={{ width: "180px" }}>Type / Target</th>
                  <th style={{ width: "100px" }}>Status</th>
                  <th style={{ width: "200px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                <SortableContext items={sortableItemIds} strategy={rectSortingStrategy}>
                  {renderTree(tree)}
                </SortableContext>
              </tbody>
            </table>
            {navItems.length === 0 && (
              <div className="empty-state-wrapper">
                <p>No navigation items yet. Click "Add Menu Item" to create one.</p>
              </div>
            )}
          </div>
        </DndContext>
      </Card>

      {showDialog && (
        <div className="dialog-overlay" onClick={closeDialog} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 id="dialog-title">{editingItem ? "Edit Menu Item" : "Add Menu Item"}</h2>
              <button className="dialog-close" onClick={closeDialog} aria-label="Close">✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="dialog-body">
                {dialogError && <div className="shell-statusbanner rejected" style={{ marginBottom: "16px" }}>{dialogError}</div>}

                <div className="form-group">
                  <label htmlFor="label">Label *</label>
                  <input
                    type="text"
                    id="label"
                    value={formData.label}
                    onChange={(e) => setFormData((p) => ({ ...p, label: e.target.value }))}
                    placeholder="Menu label"
                    disabled={dialogLoading}
                    className="shell-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="type">Type *</label>
                  <select
                    id="type"
                    value={formData.type}
                    onChange={(e) => setFormData((p) => ({ ...p, type: e.target.value }))}
                    disabled={dialogLoading}
                    className="shell-select"
                  >
                    <option value="page">Internal Page</option>
                    <option value="external">External Link</option>
                    <option value="anchor">Anchor Link</option>
                  </select>
                </div>

                {formData.type === "page" && (
                  <div className="form-group">
                    <label htmlFor="pageId">Page *</label>
                    <select
                      id="pageId"
                      value={formData.pageId}
                      onChange={(e) => setFormData((p) => ({ ...p, pageId: e.target.value }))}
                      disabled={dialogLoading}
                      className="shell-select"
                    >
                      <option value="">Select a page</option>
                      {pages.map((page) => (
                        <option key={page._id} value={page._id}>{page.title} (/{page.slug})</option>
                      ))}
                    </select>
                  </div>
                )}

                {(formData.type === "external" || formData.type === "anchor") && (
                  <div className="form-group">
                    <label htmlFor="url">URL *</label>
                    <input
                      type={formData.type === "external" ? "url" : "text"}
                      id="url"
                      value={formData.url}
                      onChange={(e) => setFormData((p) => ({ ...p, url: e.target.value }))}
                      placeholder={formData.type === "external" ? "https://example.com" : "#section-id"}
                      disabled={dialogLoading}
                      className="shell-input"
                    />
                    <p className="field-hint">
                      {formData.type === "external" ? "Full URL including https://" : "Anchor link starting with #"}
                    </p>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="parentId">Parent Menu Item (optional)</label>
                  <select
                    id="parentId"
                    value={formData.parentId}
                    onChange={(e) => setFormData((p) => ({ ...p, parentId: e.target.value }))}
                    disabled={dialogLoading}
                    className="shell-select"
                  >
                    <option value="">Top level (no parent)</option>
                    {navItems
                      .filter((i) => i._id !== (editingItem?._id || ""))
                      .map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.label}
                        </option>
                      ))}
                  </select>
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
                  <div className="form-group" style={{ alignItems: "flex-end", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.isVisible}
                        onChange={(e) => setFormData((p) => ({ ...p, isVisible: e.target.checked }))}
                        disabled={dialogLoading}
                      />
                      <span>Visible</span>
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.openInNewTab}
                        onChange={(e) => setFormData((p) => ({ ...p, openInNewTab: e.target.checked }))}
                        disabled={dialogLoading}
                      />
                      <span>Open in new tab</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="dialog-footer">
                <PillButton variant="gray" type="button" onClick={closeDialog} disabled={dialogLoading}>Cancel</PillButton>
                <PillButton variant="blue" type="submit" disabled={dialogLoading} loading={dialogLoading}>
                  {editingItem ? "Update" : "Create"}
                </PillButton>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .admin-navigation {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .nav-tree-table-wrapper {
          overflow-x: auto;
        }
        .shell-table {
          width: 100%;
          border-collapse: collapse;
        }
        .shell-table th,
        .shell-table td {
          padding: 12px 24px;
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
        .shell-table tr:hover td {
          background: var(--shell-bg);
        }
        .nav-item-row {
          display: flex;
          align-items: center;
        }
        .drag-handle {
          cursor: grab;
          color: var(--shell-muted);
          padding: 4px;
        }
        .drag-handle:active { cursor: grabbing; }
        .item-label {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .indent { width: 20px; }
        .expand-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          color: var(--shell-muted);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .expand-btn:hover { color: var(--shell-ink); }
        .type-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .type-page { background: rgba(59, 130, 246, 0.12); color: var(--shell-blue); }
        .type-external { background: rgba(245, 158, 11, 0.12); color: var(--shell-warning); }
        .type-anchor { background: var(--shell-border); color: var(--shell-muted); }
        .target-info { font-size: 13px; color: var(--shell-muted); margin-top: 2px; }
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
        .empty-state-wrapper {
          padding: 48px 24px;
          text-align: center;
          color: var(--shell-muted);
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
        .shell-input,
        .shell-select,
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
        .shell-select:focus,
        .shell-textarea:focus {
          outline: none;
          border-color: var(--shell-primary);
          box-shadow: 0 0 0 3px rgba(var(--shell-primary-rgb), 0.15);
        }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
        .checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; color: var(--shell-ink); }
        .field-hint { font-size: 12px; color: var(--shell-muted); }
      `}</style>
    </div>
  );
}

const getVisibleNavItemIds = (items, expandedItems) =>
  items.flatMap((item) => [
    item._id,
    ...(expandedItems.has(item._id)
      ? getVisibleNavItemIds(item.children || [], expandedItems)
      : []),
  ]);

const SortableNavItem = ({ item, depth, pages, expanded, onToggleExpanded, onEdit, onDelete, onToggleVisible, onAddChild }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item._id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasChildren = item.children && item.children.length > 0;
  const page = pages.find((p) => p._id === item.pageId);

  return (
    <>
      <tr ref={setNodeRef} style={style} {...attributes} {...listeners} className="nav-item-row">
        <td>
          <span className="drag-handle" {...listeners}>⋮⋮</span>
        </td>
        <td>
          <div className="item-label" style={{ paddingLeft: `${depth * 20}px` }}>
            {hasChildren && (
              <button className="expand-btn" onClick={() => onToggleExpanded(item._id)}>
                {expanded ? <ChevronDown width="16" height="16" strokeWidth={2} /> : <ChevronRight width="16" height="16" strokeWidth={2} />}
              </button>
            )}
            {!hasChildren && <span className="indent" />}
            <strong>{item.label}</strong>
            {hasChildren && expanded && (
              <PillButton variant="gray" size="sm" onClick={onAddChild} icon={<Plus width="12" height="12" strokeWidth={2} />}>
                Add Child
              </PillButton>
            )}
          </div>
        </td>
        <td>
          <span className={`type-badge type-${item.type}`}>
            {item.type === "page" && <FileText width="10" height="10" strokeWidth={2} />}
            {item.type === "external" && <Link2 width="10" height="10" strokeWidth={2} />}
            {item.type === "anchor" && <Hash width="10" height="10" strokeWidth={2} />}
            {item.type}
          </span>
          {item.type === "page" && page && (
            <div className="target-info">/{page.slug}</div>
          )}
          {item.type === "external" && item.url && (
            <div className="target-info">{item.url}</div>
          )}
          {item.type === "anchor" && item.url && (
            <div className="target-info">{item.url}</div>
          )}
        </td>
        <td>
          <label className="toggle">
            <input
              type="checkbox"
              checked={item.isVisible}
              onChange={() => onToggleVisible(item)}
            />
            <span className="toggle-slider"></span>
          </label>
        </td>
        <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
          <PillButton variant="gray" size="sm" onClick={() => onEdit(item)} icon={<Edit width="14" height="14" strokeWidth={2} />}>
            Edit
          </PillButton>
          <PillButton variant="red" size="sm" onClick={() => onDelete(item)} icon={<Trash2 width="14" height="14" strokeWidth={2} />}>
            Delete
          </PillButton>
        </td>
      </tr>
      {hasChildren && expanded && (
        <>
          {item.children.map((child) => (
            <SortableNavItem
              key={child._id}
              item={child}
              depth={depth + 1}
              pages={pages}
              expanded={expanded}
              onToggleExpanded={onToggleExpanded}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleVisible={onToggleVisible}
              onAddChild={onAddChild}
            />
          ))}
        </>
      )}
    </>
  );
};