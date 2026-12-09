import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    imageKey: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    link: { type: String, trim: true, maxlength: 500 }, // internal route or external URL
    category: { type: String, required: true, trim: true, maxlength: 100 }, // e.g., "Campus Facilities", "Student Services"
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

resourceSchema.index({ category: 1, order: 1 });

export const Resource = mongoose.models.Resource || mongoose.model("Resource", resourceSchema);