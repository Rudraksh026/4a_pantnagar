import { connectDB } from "@/lib/db.js";
import { User } from "@/models/User.js";
import { News } from "@/models/News.js";
import { Event } from "@/models/Event.js";
import { Album } from "@/models/Album.js";
import { Video } from "@/models/Video.js";

export async function getAdminStats() {
  await connectDB();

  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const startOfThisYear = new Date(now.getFullYear(), 0, 1);

  const [
    totalAlumni,
    lifeMembers,
    approvedCount,
    pendingCount,
    rejectedCount,
    thisMonthCount,
    lastMonthCount,
    lifeRequestsPending,
    newsThisYear,
    eventsThisYear,
    upcomingEvents,
    lastNews,
    lastEvent,
    albumsCount,
    videosCount,
  ] = await Promise.all([
    User.countDocuments({ role: "alumni" }),
    User.countDocuments({ role: "alumni", membershipType: "life" }),
    User.countDocuments({ role: "alumni", status: "approved" }),
    User.countDocuments({ role: "alumni", status: "pending" }),
    User.countDocuments({ role: "alumni", status: "rejected" }),
    User.countDocuments({ role: "alumni", createdAt: { $gte: startOfThisMonth } }),
    User.countDocuments({ role: "alumni", createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } }),
    User.countDocuments({ role: "alumni", "lifeRequest.status": "requested" }),
    News.countDocuments({ createdAt: { $gte: startOfThisYear } }).catch(() => 0),
    Event.countDocuments({ createdAt: { $gte: startOfThisYear } }).catch(() => 0),
    Event.countDocuments({ date: { $gte: now } }).catch(() => 0),
    News.findOne().sort({ createdAt: -1 }).select("createdAt").lean().catch(() => null),
    Event.findOne().sort({ createdAt: -1 }).select("createdAt").lean().catch(() => null),
    Album.countDocuments({ isPublished: true }).catch(() => 0),
    Video.countDocuments({ isPublished: true }).catch(() => 0),
  ]);

  const approvalRate = totalAlumni > 0 ? Math.round((approvedCount / totalAlumni) * 100) : 0;

  function relativeTime(date) {
    if (!date) return "Never";
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  }

  return {
    totalAlumni,
    lifeMembers,
    approvedCount,
    pendingCount,
    rejectedCount,
    thisMonthCount,
    lastMonthCount,
    lifeRequestsPending,
    approvalRate,
    newsThisYear,
    eventsThisYear,
    upcomingEvents,
    lastNews: relativeTime(lastNews?.createdAt),
    lastEvent: relativeTime(lastEvent?.createdAt),
    albumsCount,
    videosCount,
  };
}