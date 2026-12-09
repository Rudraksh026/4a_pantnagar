import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import { connectDB } from "@/lib/db.js";
import { User } from "@/models/User.js";
import { getNav, getSettings } from "@/lib/content.js";
import Shell from "../components/dashboard/Shell";
import { LayoutDashboard, Users, FileText, Navigation, Image, Settings, Newspaper, Calendar, GalleryVertical, Video, GraduationCap, BookOpen, Star, BarChart2, Shield } from "lucide-react";
import "../components/dashboard/shell.css";

const ICON_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/alumni", label: "Members", icon: <Users width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/news", label: "News", icon: <Newspaper width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/events", label: "Events", icon: <Calendar width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/gallery", label: "Gallery", icon: <GalleryVertical width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/videos", label: "Videos", icon: <Video width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/leadership", label: "Leadership", icon: <GraduationCap width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/resources", label: "Resources", icon: <BookOpen width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/featured-alumni", label: "Featured Alumni", icon: <Star width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/pages", label: "Pages", icon: <FileText width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/statistics", label: "Statistics", icon: <BarChart2 width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/admin/settings", label: "Settings", icon: <Settings width="22" height="22" strokeWidth={2} />, disabled: false },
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

  // Convert Mongoose ObjectId to string for client component serialization
  const serializedUser = user ? { ...user, _id: user._id.toString() } : null;

  const [settings, navItems] = await Promise.all([
    getSettings(),
    getNav(),
  ]);

  return (
    <Shell
      settings={settings}
      navItems={navItems}
      iconNavItems={ICON_NAV_ITEMS}
      user={serializedUser}
      isAdmin={true}
    >
      {children}
    </Shell>
  );
}