export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";
import { z } from "zod";

const querySchema = z.object({
  q: z.string().optional(),
  batch: z.string().optional(),
  branch: z.string().optional(),
  lifeOnly: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(24),
  sort: z.string().default("name"),
});

const PUBLIC_FIELDS = {
  name: 1,
  batch: 1,
  branch: 1,
  course: 1,
  membershipType: 1,
  lifeMemberId: 1,
  lifeMemberSince: 1,
  "profile.company": 1,
  "profile.designation": 1,
  "profile.city": 1,
  "profile.country": 1,
  "profile.linkedin": 1,
  "profile.photoKey": 1,
  "profile.showContact": 1,
  email: 1,
  phone: 1,
};

export async function GET(request) {
  const { session, response } = await requireSession("alumni");
  if (response) return response;

  try {
    await connectDB();

    const currentUser = await User.findById(session.id).select("-passwordHash").lean();
    if (!currentUser || currentUser.status !== "approved") {
      return fail("Only approved alumni can access the members directory", 403);
    }

    const { searchParams } = new URL(request.url);
    const validated = querySchema.parse(Object.fromEntries(searchParams));

    const { q, batch, branch, lifeOnly, page, limit, sort } = validated;

    const query = {
      role: "alumni",
      status: "approved",
      "profile.showInDirectory": true,
      _id: { $ne: currentUser._id }, // Exclude admin by default since admin role is not alumni
    };

    if (lifeOnly === "true") {
      query.membershipType = "life";
    }
    if (batch) query.batch = parseInt(batch, 10);
    if (branch) query.branch = { $regex: branch, $options: "i" };
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { "profile.company": { $regex: q, $options: "i" } },
        { "profile.city": { $regex: q, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      User.find(query).select(PUBLIC_FIELDS).sort(sortOptions).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ]);

    // Filter out email and phone unless showContact is true
    const filteredItems = items.map((user) => {
      const result = { ...user };
      if (!user.profile?.showContact) {
        delete result.email;
        delete result.phone;
      }
      return result;
    });

    return ok({
      items: filteredItems,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return fail(error.errors[0].message, 400);
    }
    console.error("[alumni/members GET] Error:", error);
    return fail("Failed to fetch members", 500);
  }
}