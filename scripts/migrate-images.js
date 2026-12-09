import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { Leader } from "@/models/Leader.js";
import { Resource } from "@/models/Resource.js";
import { FeaturedAlumni } from "@/models/FeaturedAlumni.js";
import { Settings } from "@/models/Settings.js";
import { uploadToR2 } from "@/lib/r2.js";
import { imageUrl, images, slides } from "@/app/data/site-data.js";

const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || "https://pub-xxxxx.r2.dev";

async function downloadAndUpload(url, folder = "migrated") {
  try {
    console.log(`  Downloading: ${url}`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "image/jpeg";

    // Determine extension from content type or URL
    let extension = ".jpg";
    if (contentType.includes("png")) extension = ".png";
    else if (contentType.includes("webp")) extension = ".webp";
    else if (contentType.includes("gif")) extension = ".gif";

    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`;
    const result = await uploadToR2(Buffer.from(buffer), filename, contentType);

    return `${R2_PUBLIC_URL}/${result.key}`;
  } catch (error) {
    console.error(`  ❌ Failed to migrate ${url}:`, error.message);
    return url; // Return original URL on failure
  }
}

async function migrateImages() {
  await connectDB();
  console.log("Connected to database\n");

  // Migrate Banner images
  console.log("=== Migrating Banner Images ===");
  const banners = await Banner.find({}).lean();
  for (const banner of banners) {
    if (banner.imageUrl && (banner.imageUrl.includes("unsplash.com") || banner.imageUrl.includes("vaave.s3.amazonaws.com"))) {
      console.log(`Banner: ${banner.title}`);
      const newUrl = await downloadAndUpload(banner.imageUrl, "banners");
      if (newUrl !== banner.imageUrl) {
        banner.imageUrl = newUrl;
        await Banner.findByIdAndUpdate(banner._id, { imageUrl: newUrl });
        console.log(`  ✅ Updated to: ${newUrl}`);
      }
    }
  }

  // Migrate Leader images
  console.log("\n=== Migrating Leader Images ===");
  const leaders = await Leader.find({}).lean();
  for (const leader of leaders) {
    if (leader.photoUrl && (leader.photoUrl.includes("unsplash.com") || leader.photoUrl.includes("vaave.s3.amazonaws.com"))) {
      console.log(`Leader: ${leader.name}`);
      const newUrl = await downloadAndUpload(leader.photoUrl, "leaders");
      if (newUrl !== leader.photoUrl) {
        leader.photoUrl = newUrl;
        await Leader.findByIdAndUpdate(leader._id, { photoUrl: newUrl });
        console.log(`  ✅ Updated to: ${newUrl}`);
      }
    }
  }

  // Migrate Resource images
  console.log("\n=== Migrating Resource Images ===");
  const resources = await Resource.find({}).lean();
  for (const resource of resources) {
    if (resource.imageUrl && (resource.imageUrl.includes("unsplash.com") || resource.imageUrl.includes("vaave.s3.amazonaws.com"))) {
      console.log(`Resource: ${resource.title}`);
      const newUrl = await downloadAndUpload(resource.imageUrl, "resources");
      if (newUrl !== resource.imageUrl) {
        resource.imageUrl = newUrl;
        await Resource.findByIdAndUpdate(resource._id, { imageUrl: newUrl });
        console.log(`  ✅ Updated to: ${newUrl}`);
      }
    }
  }

  // Migrate Featured Alumni images
  console.log("\n=== Migrating Featured Alumni Images ===");
  const alumni = await FeaturedAlumni.find({}).lean();
  for (const alum of alumni) {
    if (alum.photoUrl && (alum.photoUrl.includes("unsplash.com") || alum.photoUrl.includes("vaave.s3.amazonaws.com"))) {
      console.log(`Alumni: ${alum.name}`);
      const newUrl = await downloadAndUpload(alum.photoUrl, "featured-alumni");
      if (newUrl !== alum.photoUrl) {
        alum.photoUrl = newUrl;
        await FeaturedAlumni.findByIdAndUpdate(alum._id, { photoUrl: newUrl });
        console.log(`  ✅ Updated to: ${newUrl}`);
      }
    }
  }

  // Migrate Settings university image
  console.log("\n=== Migrating Settings Images ===");
  const settings = await Settings.getSingleton();
  let updated = false;

  if (settings.university?.imageUrl && (settings.university.imageUrl.includes("unsplash.com") || settings.university.imageUrl.includes("vaave.s3.amazonaws.com"))) {
    console.log("University image:");
    const newUrl = await downloadAndUpload(settings.university.imageUrl, "settings");
    if (newUrl !== settings.university.imageUrl) {
      settings.university.imageUrl = newUrl;
      updated = true;
      console.log(`  ✅ Updated to: ${newUrl}`);
    }
  }

  if (settings.university?.logoUrl && (settings.university.logoUrl.includes("unsplash.com") || settings.university.logoUrl.includes("vaave.s3.amazonaws.com"))) {
    console.log("University logo:");
    const newUrl = await downloadAndUpload(settings.university.logoUrl, "settings");
    if (newUrl !== settings.university.logoUrl) {
      settings.university.logoUrl = newUrl;
      updated = true;
      console.log(`  ✅ Updated to: ${newUrl}`);
    }
  }

  if (settings.logoUrl && (settings.logoUrl.includes("unsplash.com") || settings.logoUrl.includes("vaave.s3.amazonaws.com"))) {
    console.log("Site logo:");
    const newUrl = await downloadAndUpload(settings.logoUrl, "settings");
    if (newUrl !== settings.logoUrl) {
      settings.logoUrl = newUrl;
      updated = true;
      console.log(`  ✅ Updated to: ${newUrl}`);
    }
  }

  if (updated) {
    await settings.save();
  }

  console.log("\n✅ Image migration completed!");
}

migrateImages()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  });