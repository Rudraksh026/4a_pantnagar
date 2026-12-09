#!/usr/bin/env bun
/**
 * Ensure all MongoDB indexes are created
 * Run with: bun run scripts/ensure-indexes.js
 */

import { connectDB } from "../lib/db.js";
import {
  User,
  News,
  Event,
  Album,
  Page,
  Nav,
  Banner,
  Video,
  ActivityLog,
  Leader,
  Resource,
  FeaturedAlumni,
  Settings,
  RateLimit,
} from "../models/index.js";

async function ensureIndexes() {
  console.log("[indexes] Connecting to MongoDB...");
  await connectDB();
  console.log("[indexes] Connected");

  const models = [
    { model: User, name: "User" },
    { model: News, name: "News" },
    { model: Event, name: "Event" },
    { model: Album, name: "Album" },
    { model: Page, name: "Page" },
    { model: Nav, name: "Nav" },
    { model: Banner, name: "Banner" },
    { model: Video, name: "Video" },
    { model: ActivityLog, name: "ActivityLog" },
    { model: Leader, name: "Leader" },
    { model: Resource, name: "Resource" },
    { model: FeaturedAlumni, name: "FeaturedAlumni" },
    { model: Settings, name: "Settings" },
    { model: RateLimit, name: "RateLimit" },
  ];

  for (const { model, name } of models) {
    try {
      console.log(`[indexes] Syncing indexes for ${name}...`);
      await model.syncIndexes();
      console.log(`[indexes] ✓ ${name} indexes synced`);
    } catch (error) {
      console.error(`[indexes] ✗ ${name} failed:`, error.message);
    }
  }

  console.log("[indexes] All indexes processed");
  process.exit(0);
}

ensureIndexes().catch((error) => {
  console.error("[indexes] Fatal error:", error);
  process.exit(1);
});