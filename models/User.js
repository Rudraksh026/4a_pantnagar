import mongoose from "mongoose";

const lifeRequestSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ["none", "requested", "approved", "rejected"], default: "none" },
    requestedAt: { type: Date },
    reference: { type: String, maxlength: 100, trim: true },
    note: { type: String, maxlength: 300, trim: true },
    decidedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    photoKey: String,
    company: String,
    designation: String,
    city: String,
    country: String,
    linkedin: String,
    bio: String,
    showInDirectory: { type: Boolean, default: true },
    showContact: { type: Boolean, default: false },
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
    lifeRequest: { type: lifeRequestSchema, default: {} },
    approvedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

userSchema.index({ status: 1 });
userSchema.index({ membershipType: 1 });
userSchema.index({ lifeMemberId: 1 }, { unique: true, sparse: true });
userSchema.index({ "lifeRequest.status": 1 });

export const User = mongoose.models.User || mongoose.model("User", userSchema);