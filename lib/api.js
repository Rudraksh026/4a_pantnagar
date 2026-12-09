export function ok(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}

export function fail(message, status = 400, headers = {}) {
  return Response.json({ error: message }, { status, headers });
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