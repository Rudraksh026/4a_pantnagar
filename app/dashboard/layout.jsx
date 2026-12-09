import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import { connectDB } from "@/lib/db.js";
import { User } from "@/models/User.js";
import { getSettings } from "@/lib/content.js";
import Shell from "../components/dashboard/Shell";
import { LayoutDashboard, Users, Newspaper, Calendar, GalleryVertical, Video } from "lucide-react";
import "../components/dashboard/shell.css";

const ICON_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/dashboard/members", label: "Members", icon: <Users width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/dashboard/news", label: "Newsroom", icon: <Newspaper width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/dashboard/events", label: "Events", icon: <Calendar width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/dashboard/gallery", label: "Gallery", icon: <GalleryVertical width="22" height="22" strokeWidth={2} />, disabled: false },
  { href: "/dashboard/videos", label: "Videos", icon: <Video width="22" height="22" strokeWidth={2} />, disabled: false },
];

export default async function DashboardLayout({ children }) {
  const session = await getSession();

  if (!session) {
    redirect("/?login=1");
  }

  if (session.role !== "alumni") {
    redirect("/");
  }

  await connectDB();

  const user = await User.findById(session.id).select("-passwordHash").lean();

  if (!user) {
    redirect("/?login=1");
  }

  const settings = await getSettings();

  // Convert Mongoose ObjectId to string for client component serialization
  const userWithAvatar = {
    ...user,
    _id: user._id.toString(),
    name: user.name,
    photoUrl: user.profile?.photoKey ? `/api/upload/${user.profile.photoKey}` : null,
  };

  return (
    <Shell
      settings={settings}
      navItems={[]}
      iconNavItems={ICON_NAV_ITEMS}
      user={userWithAvatar}
      isAdmin={false}
    >
      {children}
    </Shell>
  );
}