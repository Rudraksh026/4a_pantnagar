export function ok(data, status = 200) {
  return Response.json(data, { status });
}

export function fail(message, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function requireSession(requiredRole) {
  const { getSession } = await import("./auth.js");
  const session = await getSession();

  if (!session) {
    return { session: null, response: fail("Unauthorized", 401) };
  }

  if (requiredRole && session.role !== requiredRole) {
    return { session: null, response: fail("Forbidden", 403) };
  }

  return { session, response: null };
}