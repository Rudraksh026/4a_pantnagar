import mongoose from "mongoose";

const navSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: ["page", "external", "anchor"], required: true },
    pageId: { type: mongoose.Schema.Types.ObjectId, ref: "Page" },
    url: { type: String, trim: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Nav" },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    openInNewTab: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Nav = mongoose.models.Nav || mongoose.model("Nav", navSchema);