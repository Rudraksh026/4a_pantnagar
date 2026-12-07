import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    imageKey: { type: String, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    title: { type: String, trim: true },
    subtitle: { type: String, trim: true },
    linkUrl: { type: String, trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Banner = mongoose.models.Banner || mongoose.model("Banner", bannerSchema);