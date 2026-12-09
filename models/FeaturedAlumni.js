import mongoose from "mongoose";

const featuredAlumniSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    batch: { type: String, required: true, trim: true, maxlength: 50 }, // e.g., "2015", "Batch of 2015"
    branch: { type: String, required: true, trim: true, maxlength: 100 }, // e.g., "Computer Science"
    currentRole: { type: String, required: true, trim: true, maxlength: 200 },
    company: { type: String, required: true, trim: true, maxlength: 200 },
    photoKey: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    testimonial: { type: String, trim: true, maxlength: 1000 },
    linkedinUrl: { type: String, trim: true, maxlength: 500 },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const FeaturedAlumni = mongoose.models.FeaturedAlumni || mongoose.model("FeaturedAlumni", featuredAlumniSchema);