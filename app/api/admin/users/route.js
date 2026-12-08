export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { requireSession } from "@/lib/api";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  const { session, response } = await requireSession("admin");
  if (response) return response;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const status = searchParams.get("status");
    const role = searchParams.get("role");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "-createdAt";

    const query = {};
    if (status) query.status = status;
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const sortOptions = {};
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const sortOrder = sort.startsWith("-") ? -1 : 1;
    sortOptions[sortField] = sortOrder;

    const skip = (page - 1) * limit;

    const [users, total, pending] = await Promise.all([
      User.find(query)
        .select("-passwordHash")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      User.countDocuments({ status: "pending" }),
    ]);

    return ok({
      users,
      total,
      pending,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[admin/users GET] Error:", error);
    return fail("Failed to fetch users", 500);
  }
}