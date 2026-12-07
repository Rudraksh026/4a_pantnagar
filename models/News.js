import mongoose from "mongoose";

const newsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, trim: true },
    content: { type: String, default: "" },
    coverKey: { type: String, trim: true },
    coverUrl: { type: String, trim: true },
    publishedAt: { type: Date },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const News = mongoose.models.News || mongoose.model("News", newsSchema);