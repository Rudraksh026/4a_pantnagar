import { getSettings } from "@/lib/content.js";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://4apantnagar.org";

export default async function robots() {
  const settings = await getSettings();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/dashboard/", "/register", "/login"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}