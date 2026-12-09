export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User, Event, Album, Video, News } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";

function formatMonth(date) {
  return date.toISOString().slice(0, 7); // YYYY-MM
}

async function getMonthlyCounts(model, dateField, months = 12) {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

  const pipeline = [
    {
      $match: {
        [dateField]: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m", date: `$${dateField}` },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ];

  const results = await model.aggregate(pipeline);

  // Fill in missing months with 0
  const monthMap = new Map(results.map(r => [r._id, r.count]));
  const filled = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = formatMonth(d);
    filled.unshift({
      month: key,
      count: monthMap.get(key) || 0,
    });
  }

  return filled;
}

async function getBranchDistribution() {
  return User.aggregate([
    { $match: { role: "alumni", branch: { $exists: true, $ne: null } } },
    { $group: { _id: "$branch", count: { $sum: 1 } } },
    { $project: { branch: "$_id", count: 1, _id: 0 } },
    { $sort: { count: -1 } },
  ]);
}

async function getBatchDistribution() {
  return User.aggregate([
    { $match: { role: "alumni", batch: { $exists: true, $ne: null } } },
    { $group: { _id: "$batch", count: { $sum: 1 } } },
    { $project: { batch: "$_id", count: 1, _id: 0 } },
    { $sort: { batch: -1 } },
    { $limit: 20 },
  ]);
}

async function getMembershipTypeDistribution() {
  return User.aggregate([
    { $match: { role: "alumni" } },
    { $group: { _id: "$membershipType", count: { $sum: 1 } } },
    { $project: { type: "$_id", count: 1, _id: 0 } },
    { $sort: { count: -1 } },
  ]);
}

async function getStatusDistribution() {
  return User.aggregate([
    { $match: { role: "alumni" } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { status: "$_id", count: 1, _id: 0 } },
    { $sort: { count: -1 } },
  ]);
}

async function getEventTypeDistribution() {
  return Event.aggregate([
    { $group: { _id: "$type", count: { $sum: 1 } } },
    { $project: { type: "$_id", count: 1, _id: 0 } },
    { $sort: { count: -1 } },
  ]);
}

export async function GET() {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    // Parallel queries for performance
    const [
      alumniTotal,
      alumniApproved,
      alumniPending,
      alumniRejected,
      alumniLifeMembers,
      alumniLifeRequested,
      alumniByBranch,
      alumniByBatch,
      alumniByMembershipType,
      alumniByStatus,
      alumniByMonth,
      eventsTotal,
      eventsUpcoming,
      eventsPast,
      eventsByMonth,
      eventsByType,
      albumsTotal,
      videosTotal,
      newsTotal,
      albumsByMonth,
      videosByMonth,
      newsByMonth,
      lifeMembersByMonth,
    ] = await Promise.all([
      // Alumni counts
      User.countDocuments({ role: "alumni" }),
      User.countDocuments({ role: "alumni", status: "approved" }),
      User.countDocuments({ role: "alumni", status: "pending" }),
      User.countDocuments({ role: "alumni", status: "rejected" }),
      User.countDocuments({ role: "alumni", membershipType: "life" }),
      User.countDocuments({ role: "alumni", "lifeRequest.status": "requested" }),

      // Alumni distributions
      getBranchDistribution(),
      getBatchDistribution(),
      getMembershipTypeDistribution(),
      getStatusDistribution(),

      // Growth data
      User.aggregate([
        {
          $match: {
            role: "alumni",
            createdAt: { $gte: twelveMonthsAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Events
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now } }),
      Event.countDocuments({ date: { $lt: now } }),
      getMonthlyCounts(Event, "date"),
      getEventTypeDistribution(),

      // Content
      Album.countDocuments(),
      Video.countDocuments(),
      News.countDocuments(),
      getMonthlyCounts(Album, "createdAt"),
      getMonthlyCounts(Video, "createdAt"),
      getMonthlyCounts(News, "createdAt"),

      // Life member growth
      User.aggregate([
        {
          $match: {
            role: "alumni",
            membershipType: "life",
            "lifeMemberSince": { $gte: twelveMonthsAgo },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$lifeMemberSince" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    // Fill missing months for alumni growth
    const alumniMonthMap = new Map(alumniByMonth.map(r => [r._id, r.count]));
    const alumniByMonthFilled = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = formatMonth(d);
      alumniByMonthFilled.unshift({
        month: key,
        count: alumniMonthMap.get(key) || 0,
      });
    }

    // Fill missing months for life members growth
    const lifeMonthMap = new Map(lifeMembersByMonth.map(r => [r._id, r.count]));
    const lifeMembersByMonthFilled = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = formatMonth(d);
      lifeMembersByMonthFilled.unshift({
        month: key,
        count: lifeMonthMap.get(key) || 0,
      });
    }

    // Fill missing months for events growth
    const eventsMonthMap = new Map(eventsByMonth.map(r => [r.month, r.count]));
    const eventsByMonthFilled = eventsByMonth.map(r => ({
      month: r.month,
      count: r.count,
    }));

    const stats = {
      alumni: {
        total: alumniTotal,
        approved: alumniApproved,
        pending: alumniPending,
        rejected: alumniRejected,
        lifeMembers: alumniLifeMembers,
        lifeRequested: alumniLifeRequested,
        byBranch: alumniByBranch,
        byBatch: alumniByBatch,
        byMembershipType: alumniByMembershipType,
        byStatus: alumniByStatus,
        byMonth: alumniByMonthFilled,
      },
      events: {
        total: eventsTotal,
        upcoming: eventsUpcoming,
        past: eventsPast,
        byMonth: eventsByMonthFilled,
        byType: eventsByType,
      },
      content: {
        albums: albumsTotal,
        videos: videosTotal,
        news: newsTotal,
        albumsByMonth,
        videosByMonth,
        newsByMonth,
      },
      growth: {
        alumniByMonth: alumniByMonthFilled,
        lifeMembersByMonth: lifeMembersByMonthFilled,
        eventsByMonth: eventsByMonthFilled,
      },
    };

    return ok({ stats });
  } catch (error) {
    console.error("[admin/statistics GET] Error:", error);
    return fail("Failed to fetch statistics", 500);
  }
}