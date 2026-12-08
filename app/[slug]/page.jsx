import { notFound } from "next/navigation";
import { getPageBySlug, getNav, getSettings } from "@/lib/content.js";
import PageShell from "@/app/PageShell";

export async function generateStaticParams() {
  // This will be populated at build time
  return [];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) return { title: "Page Not Found" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription,
  };
}

export default async function Page({ params }) {
  const { slug } = await params;

  // Check for reserved slugs
  const reservedSlugs = [
    "admin", "dashboard", "api", "auth", "login", "register", "logout",
    "settings", "profile", "changepassword", "alumni", "banners",
    "navigation", "pages", "news", "events", "gallery", "videos"
  ];

  if (reservedSlugs.includes(slug)) {
    notFound();
  }

  const [page, nav, settings] = await Promise.all([
    getPageBySlug(slug),
    getNav(),
    getSettings(),
  ]);

  if (!page) {
    notFound();
  }

  return <PageShell page={page} nav={nav} settings={settings} />;
}