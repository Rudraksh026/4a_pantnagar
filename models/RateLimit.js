import mongoose from "mongoose";

const rateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    windowStart: { type: Date, required: true },
    count: { type: Number, required: true, default: 1 },
    // For lockout tracking
    lockoutUntil: { type: Date },
    failedAttempts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index for efficient lookups and TTL-based cleanup
rateLimitSchema.index({ key: 1, windowStart: 1 }, { unique: true });
// TTL index - documents expire after 24 hours (adjustable per use case)
rateLimitSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

export const RateLimit = mongoose.models.RateLimit || mongoose.model("RateLimit", rateLimitSchema);