import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    youtubeUrl: { type: String, required: true, trim: true },
    youtubeId: { type: String, trim: true },
    description: { type: String, trim: true },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

videoSchema.index({ slug: 1 }, { unique: true });

export const Video = mongoose.models.Video || mongoose.model("Video", videoSchema);