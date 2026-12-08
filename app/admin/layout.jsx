import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import { connectDB } from "@/lib/db.js";
import { User } from "@/models/User.js";
import { getNav, getSettings } from "@/lib/content.js";
import Shell from "../components/dashboard/Shell";
import { LayoutDashboard, Users, FileText, Navigation, Image, Settings, Newspaper, Calendar, GalleryVertical, Video } from "lucide-react";
import "../components/dashboard/shell.css";

const ICON_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/alumni", label: "Members", icon: <Users width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/news", label: "News", icon: <Newspaper width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/events", label: "Events", icon: <Calendar width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/gallery", label: "Gallery", icon: <GalleryVertical width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/videos", label: "Videos", icon: <Video width="22" height="22" strokeWidth={2} />, disabled: false },
];

export default async function AdminLayout({ children }) {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/");
  }

  await connectDB();

  const user = await User.findById(session.id).select("-passwordHash").lean();

  if (!user) {
    redirect("/");
  }

  const [settings, navItems] = await Promise.all([
    getSettings(),
    getNav(),
  ]);

  return (
    <Shell
      settings={settings}
      navItems={navItems}
      iconNavItems={ICON_NAV_ITEMS}
      user={user}
      isAdmin={true}
    >
      {children}
    </Shell>
  );
}