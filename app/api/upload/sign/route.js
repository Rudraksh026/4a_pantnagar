export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  const { requireSession } = await import("@/lib/api");
  const { createUploadUrl } = await import("@/lib/r2");

  const { session, response } = await requireSession();

  if (response) return response;

  try {
    const body = await request.json();
    const { folder, contentType, size } = body;

    if (!folder || !contentType || !size) {
      return Response.json({ error: "Missing required fields: folder, contentType, size" }, { status: 400 });
    }

    const result = await createUploadUrl({ folder, contentType, size });
    return Response.json(result);
  } catch (error) {
    if (error.name === "ZodError") {
      return Response.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error("[upload/sign] Error:", error);
    return Response.json({ error: "Failed to create upload URL" }, { status: 500 });
  }
}