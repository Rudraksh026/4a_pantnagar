import { Metadata } from "next";

export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://4apantnagar.org";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/dashboard/", "/api/", "/_next/", "/static/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}