export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const querySchema = z.object({
  q: z.string().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  membershipType: z.enum(["general", "life"]).optional(),
  batch: z.string().optional(),
  lifeRequest: z.enum(["none", "requested", "approved", "rejected"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sort: z.string().default("-createdAt"),
});

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const validated = querySchema.parse(Object.fromEntries(searchParams));

    const { q, status, membershipType, batch, lifeRequest, page, limit, sort } = validated;

    const query = { role: "alumni" }; // Exclude admin users

    if (status) query.status = status;
    if (membershipType) query.membershipType = membershipType;
    if (batch) query.batch = parseInt(batch, 10);
    if (lifeRequest) query["lifeRequest.status"] = lifeRequest;
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [items, total, counts] = await Promise.all([
      User.find(query)
        .select("-passwordHash")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      User.aggregate([
        { $match: { role: "alumni" } },
        {
          $group: {
            _id: null,
            all: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
            approved: { $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } },
            life: { $sum: { $cond: [{ $eq: ["$membershipType", "life"] }, 1, 0] } },
            lifeRequested: { $sum: { $cond: [{ $eq: ["$lifeRequest.status", "requested"] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const countData = counts[0] || { all: 0, pending: 0, approved: 0, rejected: 0, life: 0, lifeRequested: 0 };

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      counts: {
        all: countData.all,
        pending: countData.pending,
        approved: countData.approved,
        rejected: countData.rejected,
        life: countData.life,
        lifeRequested: countData.lifeRequested,
      },
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[admin/alumni GET] Error:", error);
    return fail("Failed to fetch alumni", 500);
  }
}