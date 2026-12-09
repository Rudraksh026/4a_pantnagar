import { connectDB } from "./db.js";
import { RateLimit } from "../models/index.js";

const DUMMY_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.PZvO.S";

function getClientId(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

function sanitizeKey(key) {
  // Remove any characters that could be used for injection
  return key.replace(/[^a-zA-Z0-9_:.-]/g, "_");
}

export async function checkRateLimit(key, options = {}) {
  const {
    limit = 10,
    windowMs = 60 * 1000,
    lockoutThreshold = 5,
    lockoutDurationMs = 15 * 60 * 1000,
  } = options;

  const sanitizedKey = sanitizeKey(key);
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMs);

  await connectDB();

  const result = await RateLimit.findOneAndUpdate(
    { key: sanitizedKey, windowStart: { $gte: windowStart } },
    {
      $inc: { count: 1 },
      $setOnInsert: { key: sanitizedKey, windowStart: now },
    },
    { upsert: true, new: true }
  );

  // Check for lockout
  if (result.lockoutUntil && result.lockoutUntil > now) {
    const resetSeconds = Math.ceil((result.lockoutUntil.getTime() - now.getTime()) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetAt: result.lockoutUntil.getTime(),
      retryAfter: resetSeconds,
      locked: true,
    };
  }

  // Check if limit exceeded
  if (result.count > limit) {
    // Check if we should trigger a lockout
    if (result.failedAttempts + 1 >= lockoutThreshold) {
      const lockoutUntil = new Date(now.getTime() + lockoutDurationMs);
      await RateLimit.findOneAndUpdate(
        { key: sanitizedKey },
        { $set: { lockoutUntil, failedAttempts: 0 } }
      );
      return {
        allowed: false,
        remaining: 0,
        resetAt: lockoutUntil.getTime(),
        retryAfter: Math.ceil(lockoutDurationMs / 1000),
        locked: true,
      };
    } else {
      // Increment failed attempts
      await RateLimit.findOneAndUpdate(
        { key: sanitizedKey },
        { $inc: { failedAttempts: 1 } }
      );
    }
    const resetSeconds = Math.ceil((result.windowStart.getTime() + windowMs - now.getTime()) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetAt: result.windowStart.getTime() + windowMs,
      retryAfter: resetSeconds,
      locked: false,
    };
  }

  // Reset failed attempts on successful request
  if (result.failedAttempts > 0) {
    await RateLimit.findOneAndUpdate(
      { key: sanitizedKey },
      { $set: { failedAttempts: 0 } }
    );
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - result.count),
    resetAt: result.windowStart.getTime() + windowMs,
    retryAfter: null,
    locked: false,
  };
}

export async function recordFailedAttempt(key, options = {}) {
  const { lockoutThreshold = 5, lockoutDurationMs = 15 * 60 * 1000 } = options;
  const sanitizedKey = sanitizeKey(key);
  const now = new Date();

  await connectDB();

  const result = await RateLimit.findOneAndUpdate(
    { key: sanitizedKey },
    {
      $inc: { failedAttempts: 1 },
      $setOnInsert: { key: sanitizedKey, windowStart: now, count: 0 },
    },
    { upsert: true, new: true }
  );

  // Check if lockout should be triggered
  if (result.failedAttempts >= lockoutThreshold) {
    const lockoutUntil = new Date(now.getTime() + lockoutDurationMs);
    await RateLimit.findOneAndUpdate(
      { key: sanitizedKey },
      { $set: { lockoutUntil, failedAttempts: 0 } }
    );
    return {
      locked: true,
      lockoutUntil,
      retryAfter: Math.ceil(lockoutDurationMs / 1000),
    };
  }

  return { locked: false, failedAttempts: result.failedAttempts };
}

export async function clearRateLimit(key) {
  const sanitizedKey = sanitizeKey(key);
  await connectDB();
  await RateLimit.deleteOne({ key: sanitizedKey });
}

export async function isLocked(key) {
  const sanitizedKey = sanitizeKey(key);
  await connectDB();
  const record = await RateLimit.findOne({ key: sanitizedKey, lockoutUntil: { $gt: new Date() } });
  if (record) {
    return { locked: true, retryAfter: Math.ceil((record.lockoutUntil.getTime() - Date.now()) / 1000) };
  }
  return { locked: false, retryAfter: null };
}

export function rateLimitMiddleware(options = {}) {
  return async function (request) {
    const clientId = getClientId(request);
    const key = `ratelimit:${clientId}`;
    const result = await checkRateLimit(key, options);

    if (!result.allowed) {
      return {
        allowed: false,
        response: Response.json(
          { error: "Too many requests. Please try again later." },
          {
            status: 429,
            headers: {
              "Retry-After": String(result.retryAfter || Math.ceil((result.resetAt - Date.now()) / 1000)),
              "X-RateLimit-Limit": String(options.limit || 10),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
            },
          }
        ),
      };
    }

    return {
      allowed: true,
      headers: {
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Limit": String(options.limit || 10),
        "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
      },
    };
  };
}

// Login-specific rate limiting with lockout
export async function checkLoginRateLimit(email, ip) {
  const key = `login:${email.toLowerCase()}:${ip}`;
  return checkRateLimit(key, {
    limit: 5,
    windowMs: 15 * 60 * 1000, // 15 minutes
    lockoutThreshold: 5,
    lockoutDurationMs: 15 * 60 * 1000, // 15 minutes lockout
  });
}

export async function recordLoginFailure(email, ip) {
  const key = `login:${email.toLowerCase()}:${ip}`;
  return recordFailedAttempt(key, {
    lockoutThreshold: 5,
    lockoutDurationMs: 15 * 60 * 1000,
  });
}

export async function clearLoginRateLimit(email, ip) {
  const key = `login:${email.toLowerCase()}:${ip}`;
  await clearRateLimit(key);
}