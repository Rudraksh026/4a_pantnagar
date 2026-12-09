import mongoose from "mongoose";

const leaderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    designation: { type: String, required: true, trim: true, maxlength: 200 },
    group: { type: String, required: true, trim: true, maxlength: 100 }, // e.g., "Office Bearers", "Executive Committee"
    photoKey: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    bio: { type: String, trim: true, maxlength: 1000 },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

leaderSchema.index({ group: 1, order: 1 });

export const Leader = mongoose.models.Leader || mongoose.model("Leader", leaderSchema);