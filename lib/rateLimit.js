const requests = new Map();

function getClientId(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

function checkLimit(key, limit = 10, windowMs = 60 * 1000) {
  const now = Date.now();
  const record = requests.get(key);

  if (!record) {
    requests.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + windowMs;
    return { allowed: true, remaining: limit - 1, resetAt: record.resetAt };
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count++;
  return { allowed: true, remaining: limit - record.count, resetAt: record.resetAt };
}

export function rateLimit(request, options = {}) {
  const { limit = 10, windowMs = 60 * 1000 } = options;
  const clientId = getClientId(request);
  const key = `ratelimit:${clientId}`;
  return checkLimit(key, limit, windowMs);
}

export function rateLimitMiddleware(options = {}) {
  return async function (request) {
    const result = rateLimit(request, options);
    if (!result.allowed) {
      const resetSeconds = Math.ceil((result.resetAt - Date.now()) / 1000);
      return {
        allowed: false,
        response: Response.json(
          { error: "Too many requests. Please try again later." },
          {
            status: 429,
            headers: {
              "Retry-After": String(resetSeconds),
              "X-RateLimit-Limit": String(options.limit || 10),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
            },
          }
        ),
      };
    }
    return { allowed: true, headers: { "X-RateLimit-Remaining": String(result.remaining) } };
  };
}