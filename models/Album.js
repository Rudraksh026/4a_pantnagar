import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    caption: { type: String, trim: true },
  },
  { _id: false }
);

const albumSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    coverUrl: { type: String, trim: true },
    images: { type: [imageSchema], default: [] },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Album = mongoose.models.Album || mongoose.model("Album", albumSchema);