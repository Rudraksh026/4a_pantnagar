"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useCallback, useState } from "react";

const MenuBar = ({ editor, disabled }) => {
  const addImage = useCallback(() => {
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }, [editor]);

  const addLink = useCallback(() => {
    const url = window.prompt("Enter link URL:");
    if (url) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }, [editor]);

  const removeLink = useCallback(() => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
  }, [editor]);

  if (!editor) return null;

  const buttons = [
    { label: "B", action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive("bold"), title: "Bold (Ctrl+B)" },
    { label: "I", action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive("italic"), title: "Italic (Ctrl+I)" },
    { label: "S", action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive("strike"), title: "Strikethrough", style: { textDecoration: "line-through" } },
    { label: "H1", action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive("heading", { level: 1 }), title: "Heading 1" },
    { label: "H2", action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }), title: "Heading 2" },
    { label: "H3", action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }), title: "Heading 3" },
    { label: "Quote", action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive("blockquote"), title: "Blockquote" },
    { label: "• List", action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList"), title: "Bullet List" },
    { label: "1. List", action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList"), title: "Ordered List" },
    { label: "Code", action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive("codeBlock"), title: "Code Block" },
    { label: "Link", action: addLink, active: editor.isActive("link"), title: "Add Link (Ctrl+K)", disabled: disabled || !editor.can().setLink({ href: "https://example.com" }) },
    { label: "Unlink", action: removeLink, active: false, title: "Remove Link", disabled: disabled || !editor.can().unsetLink() },
    { label: "Img", action: addImage, active: false, title: "Add Image", disabled: disabled },
    { label: "↩", action: () => editor.chain().focus().undo().run(), title: "Undo (Ctrl+Z)", disabled: disabled || !editor.can().undo() },
    { label: "↪", action: () => editor.chain().focus().redo().run(), title: "Redo (Ctrl+Shift+Z)", disabled: disabled || !editor.can().redo() },
  ];

  return (
    <div className="tiptap-menu">
      {buttons.map((btn, i) => (
        <button
          key={i}
          type="button"
          className={`menu-btn ${btn.active ? "active" : ""}`}
          onClick={btn.action}
          disabled={btn.disabled || disabled}
          title={btn.title}
          style={btn.style}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
};

export default function TiptapEditor({ content, onChange, disabled }) {
  const [sourceMode, setSourceMode] = useState(false);

  // Create extensions individually to avoid null returns from configure()
  const starterKit = StarterKit;
  const linkExtension = Link.configure({
    openOnClick: false,
    HTMLAttributes: {
      rel: "noopener noreferrer",
      target: "_blank",
    },
  });
  const imageExtension = Image.configure({
    HTMLAttributes: {
      loading: "lazy",
    },
  });

  const extensions = [starterKit, linkExtension, imageExtension].filter(Boolean);

  const editor = useEditor({
    extensions,
    content: content || "",
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "tiptap-content",
        spellcheck: "true",
      },
    },
  });

  const switchMode = (showSource) => {
    if (!showSource && sourceMode && editor) {
      editor.commands.setContent(content || "", { emitUpdate: false });
    }
    setSourceMode(showSource);
  };

  return (
    <div className="tiptap-editor">
      <div className="tiptap-mode-toggle" role="group" aria-label="Content editor mode">
        <button
          type="button"
          className={`menu-btn ${!sourceMode ? "active" : ""}`}
          onClick={() => switchMode(false)}
          aria-pressed={!sourceMode}
          disabled={disabled}
        >
          Visual
        </button>
        <button
          type="button"
          className={`menu-btn ${sourceMode ? "active" : ""}`}
          onClick={() => switchMode(true)}
          aria-pressed={sourceMode}
          disabled={disabled}
        >
          HTML source
        </button>
      </div>
      {sourceMode ? (
        <div className="tiptap-content-wrapper">
          <textarea
            className="html-source"
            aria-label="HTML source"
            value={content || ""}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled}
            spellCheck={false}
            wrap="off"
          />
          <p className="html-source-hint">
            HTML and CSS are sanitized when saved; CSS is scoped to this page. Switching to Visual may normalize unsupported markup.
          </p>
        </div>
      ) : (
        <>
          <MenuBar editor={editor} disabled={disabled} />
          <div className="tiptap-content-wrapper">
            <EditorContent editor={editor} />
          </div>
        </>
      )}
      <style jsx>{`
        .tiptap-editor {
          border: 1px solid var(--border);
          border-radius: 8px;
          background: var(--w);
          overflow: hidden;
          min-height: 300px;
        }
        .tiptap-mode-toggle {
          display: flex;
          gap: 4px;
          padding: 8px;
          border-bottom: 1px solid var(--border);
          background: var(--muted);
        }
        .tiptap-menu {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 8px;
          border-bottom: 1px solid var(--border);
          background: var(--muted);
        }
        .menu-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 32px;
          height: 32px;
          padding: 0 8px;
          border: 1px solid transparent;
          border-radius: 4px;
          background: transparent;
          color: var(--ink);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .menu-btn:hover:not(:disabled) {
          background: var(--w);
          border-color: var(--border);
        }
        .menu-btn.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
        }
        .menu-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .tiptap-content-wrapper {
          padding: 16px;
          min-height: 250px;
        }
        .html-source {
          display: block;
          box-sizing: border-box;
          width: 100%;
          min-height: 250px;
          resize: vertical;
          padding: 12px;
          border: 1px solid var(--border);
          border-radius: 4px;
          background: var(--w);
          color: var(--ink);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 13px;
          line-height: 1.6;
        }
        .html-source-hint {
          margin: 8px 0 0;
          color: var(--muted-ink);
          font-size: 12px;
        }
        .tiptap-content {
          outline: none;
          min-height: 250px;
          line-height: 1.7;
          color: var(--ink);
        }
        .tiptap-content p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: var(--muted-ink);
          pointer-events: none;
          height: 0;
        }
        .tiptap-content h1 { font-size: 2rem; font-weight: 700; margin: 1.5rem 0 1rem; }
        .tiptap-content h2 { font-size: 1.5rem; font-weight: 600; margin: 1.25rem 0 0.75rem; }
        .tiptap-content h3 { font-size: 1.25rem; font-weight: 600; margin: 1rem 0 0.5rem; }
        .tiptap-content p { margin: 0.75rem 0; }
        .tiptap-content ul, .tiptap-content ol { padding-left: 1.5rem; margin: 0.75rem 0; }
        .tiptap-content blockquote { border-left: 4px solid var(--primary); padding-left: 1rem; margin: 1rem 0; color: var(--muted-ink); font-style: italic; }
        .tiptap-content code { background: var(--muted); padding: 0.125rem 0.375rem; border-radius: 4px; font-size: 0.9em; }
        .tiptap-content pre { background: #1e1e1e; color: #d4d4d4; padding: 1rem; border-radius: 8px; overflow-x: auto; margin: 1rem 0; }
        .tiptap-content pre code { background: none; padding: 0; color: inherit; }
        .tiptap-content a { color: var(--primary); text-decoration: underline; }
        .tiptap-content img { max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; }
        .tiptap-content hr { border: none; border-top: 1px solid var(--border); margin: 2rem 0; }
      `}</style>
    </div>
  );
}