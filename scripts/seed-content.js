import { connectDB } from "@/lib/db.js";
import { Banner } from "@/models/Banner.js";
import { Nav } from "@/models/Nav.js";
import { Settings } from "@/models/Settings.js";
import { Leader } from "@/models/Leader.js";
import { Resource } from "@/models/Resource.js";
import { FeaturedAlumni } from "@/models/FeaturedAlumni.js";
import { imageUrl, images, slides, leadership, gallery, people, resources } from "@/app/data/site-data.js";

async function seed() {
  await connectDB();
  console.log("Connected to database");

  // Clear existing data (optional - comment out if you want to keep existing)
  // await Promise.all([
  //   Banner.deleteMany({}),
  //   Nav.deleteMany({}),
  //   Leader.deleteMany({}),
  //   Resource.deleteMany({}),
  //   FeaturedAlumni.deleteMany({}),
  // ]);

  // Seed Banners (Hero Carousel)
  console.log("Seeding banners...");
  const bannerDocs = slides.map((slide, index) => ({
    imageUrl: slide.image,
    title: slide.title,
    subtitle: slide.description,
    linkUrl: slide.title ? "/events" : undefined,
    order: index,
    isActive: true,
  }));
  await Banner.insertMany(bannerDocs);
  console.log(`Inserted ${bannerDocs.length} banners`);

  // Seed Navigation
  console.log("Seeding navigation...");
  const navItems = [
    { label: "Home", href: "/", order: 1, isVisible: true },
    { label: "About", href: "/about", order: 2, isVisible: true },
    { label: "Events", href: "/events", order: 3, isVisible: true },
    { label: "News", href: "/news", order: 4, isVisible: true },
    { label: "Gallery", href: "/gallery", order: 5, isVisible: true },
    { label: "Resources", href: "/resources", order: 6, isVisible: true },
    { label: "Alumni", href: "/alumni", order: 7, isVisible: true },
    { label: "Contact", href: "/contact", order: 8, isVisible: true },
  ];
  await Nav.insertMany(navItems);
  console.log(`Inserted ${navItems.length} navigation items`);

  // Seed Settings (singleton)
  console.log("Seeding settings...");
  const existingSettings = await Settings.findOne();
  if (!existingSettings) {
    await Settings.create({
      siteName: "4A Pantnagar",
      tagline: "Alumni Association of GBPUAT",
      logoUrl: "",
      footerText: "© 2024 4A Pantnagar. All rights reserved.",
      contactEmail: "info@4apantnagar.org",
      contactPhone: "+91-XXXXXXXXXX",
      address: "GBPUAT Campus, Pantnagar, Uttarakhand, India",
      socials: {
        facebook: "https://facebook.com/4apantnagar",
        instagram: "https://instagram.com/4apantnagar",
        linkedin: "https://linkedin.com/company/4apantnagar",
        youtube: "https://youtube.com/@4apantnagar",
        x: "https://x.com/4apantnagar",
      },
      university: {
        name: "G.B. Pant University of Agriculture & Technology",
        tagline: "The Temple of Learning",
        logoUrl: "",
        websiteUrl: "https://gbpuat.ac.in",
        description: "Established in 1960, GBPUAT is the first agricultural university in India, known for its contributions to agriculture education and research.",
        imageUrl: images.u4,
      },
    });
    console.log("Settings created");
  } else {
    console.log("Settings already exist, skipping");
  }

  // Seed Leaders
  console.log("Seeding leaders...");
  const leaderDocs = leadership.map((person, index) => ({
    name: person.name,
    designation: person.title.join(" "),
    group: index === 0 ? "Office Bearers" : "Executive Committee",
    photoUrl: images[person.image],
    order: index,
    isPublished: true,
  }));
  await Leader.insertMany(leaderDocs);
  console.log(`Inserted ${leaderDocs.length} leaders`);

  // Seed Resources
  console.log("Seeding resources...");
  const resourceDocs = resources.map((resource, index) => ({
    title: resource.title,
    description: resource.description,
    imageUrl: images[resource.image],
    link: `#${resource.className}`,
    category: "Campus Resources",
    order: index,
    isPublished: true,
  }));
  await Resource.insertMany(resourceDocs);
  console.log(`Inserted ${resourceDocs.length} resources`);

  // Seed Featured Alumni (using demo people data)
  console.log("Seeding featured alumni...");
  const alumniDocs = people.slice(0, 6).map(([name, batch, id], index) => ({
    name,
    batch,
    branch: "Various",
    currentRole: "Alumni",
    company: "Various Organizations",
    photoUrl: imageUrl(id, 300),
    testimonial: `Proud to be a Pantnagarian from the batch of ${batch}.`,
    linkedinUrl: undefined,
    order: index,
    isPublished: true,
  }));
  await FeaturedAlumni.insertMany(alumniDocs);
  console.log(`Inserted ${alumniDocs.length} featured alumni`);

  console.log("\n✅ Seeding completed successfully!");
  console.log("\nSummary:");
  console.log(`- Banners: ${bannerDocs.length}`);
  console.log(`- Navigation: ${navItems.length}`);
  console.log(`- Leaders: ${leaderDocs.length}`);
  console.log(`- Resources: ${resourceDocs.length}`);
  console.log(`- Featured Alumni: ${alumniDocs.length}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  });