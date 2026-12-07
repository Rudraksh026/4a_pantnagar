import mongoose from "mongoose";

const socialsSchema = new mongoose.Schema(
  {
    facebook: { type: String, trim: true },
    instagram: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    youtube: { type: String, trim: true },
    x: { type: String, trim: true },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    footerText: { type: String, trim: true },
    contactEmail: { type: String, trim: true },
    contactPhone: { type: String, trim: true },
    address: { type: String, trim: true },
    socials: { type: socialsSchema, default: {} },
  },
  { timestamps: true }
);

// Ensure singleton by only ever returning/creating the first document
settingsSchema.statics.getSingleton = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({ siteName: "4A Pantnagar" });
  }
  return settings;
};

export const Settings = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);