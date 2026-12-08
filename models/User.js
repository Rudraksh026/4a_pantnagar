import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    photoKey: String,
    company: String,
    designation: String,
    city: String,
    country: String,
    linkedin: String,
    bio: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true },
    role: { type: String, enum: ["admin", "alumni"], default: "alumni" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: { type: String, trim: true },
    membershipType: { type: String, enum: ["general", "life"], default: "general" },
    lifeMemberId: { type: String, trim: true },
    lifeMemberSince: { type: Date },
    batch: { type: Number },
    course: { type: String, trim: true },
    branch: { type: String, trim: true },
    profile: { type: profileSchema, default: {} },
    approvedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

userSchema.index({ status: 1 });
userSchema.index({ membershipType: 1 });
userSchema.index({ lifeMemberId: 1 }, { unique: true, sparse: true });

export const User = mongoose.models.User || mongoose.model("User", userSchema);