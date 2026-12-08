// Load environment variables from .env.local
import { readFileSync } from "fs";
try {
  const envContent = readFileSync(".env.local", "utf-8");
  for (const line of envContent.split("\n")) {
    const [key, ...valueParts] = line.split("=");
    if (key && !key.startsWith("#")) {
      process.env[key.trim()] = valueParts.join("=").trim();
    }
  }
} catch {}

import { connectDB } from "../lib/db.js";
import { env } from "../lib/env.js";
import { hashPassword } from "../lib/auth.js";
import { User } from "../models/User.js";
import { Settings } from "../models/Settings.js";

async function seedAdmin() {
  await connectDB();

  const adminEmail = env.ADMIN_EMAIL.toLowerCase();
  const adminPassword = env.ADMIN_PASSWORD;

  const existingAdmin = await User.findOne({ role: "admin" });

  if (existingAdmin) {
    if (existingAdmin.email !== adminEmail) {
      console.error(`[seed:admin] Error: A different admin already exists (${existingAdmin.email}). Cannot create another admin.`);
      process.exit(1);
    }
    const passwordHash = await hashPassword(adminPassword);
    existingAdmin.passwordHash = passwordHash;
    existingAdmin.status = "approved";
    await existingAdmin.save();
    console.log(`[seed:admin] Updated existing admin: ${adminEmail}`);
  } else {
    const passwordHash = await hashPassword(adminPassword);
    await User.create({
      name: "Administrator",
      email: adminEmail,
      passwordHash,
      role: "admin",
      status: "approved",
    });
    console.log(`[seed:admin] Created admin: ${adminEmail}`);
  }

  const settings = await Settings.getSingleton();
  if (!settings.siteName) {
    settings.siteName = "4A Pantnagar";
    await settings.save();
    console.log("[seed:admin] Created default Settings document");
  } else {
    console.log("[seed:admin] Settings document already exists");
  }

  console.log("[seed:admin] Done");
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error("[seed:admin] Error:", err);
  process.exit(1);
});