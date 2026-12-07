import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    coverKey: { type: String, trim: true },
    coverUrl: { type: String, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    venue: { type: String, trim: true },
    registrationUrl: { type: String, trim: true },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);