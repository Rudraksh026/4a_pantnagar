import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { clearTestDB } from "./setup.js";
import { checkRateLimit, clearRateLimit, recordFailedAttempt, isLocked } from "../lib/rateLimit.js";
import mongoose from "mongoose";
import { setupGlobalTestDB, teardownGlobalTestDB } from "./vitest.setup.js";
import { clearConnectionCache, connectDB } from "../lib/db.js";

describe("Rate Limiter (MongoDB-backed)", () => {
  beforeAll(async () => {
    await setupGlobalTestDB();
    clearConnectionCache();
    await connectDB(); // Establish connection early
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await teardownGlobalTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  describe("checkRateLimit", () => {
    it("should allow requests within limit", async () => {
      const result = await checkRateLimit("test-key-1", { limit: 5, windowMs: 60000 });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
    });

    it("should track remaining requests", async () => {
      await checkRateLimit("test-key-2", { limit: 3, windowMs: 60000 });
      await checkRateLimit("test-key-2", { limit: 3, windowMs: 60000 });
      const result = await checkRateLimit("test-key-2", { limit: 3, windowMs: 60000 });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(0);
    });

    it("should block requests over limit", async () => {
      await checkRateLimit("test-key-3", { limit: 2, windowMs: 60000 });
      await checkRateLimit("test-key-3", { limit: 2, windowMs: 60000 });
      const result = await checkRateLimit("test-key-3", { limit: 2, windowMs: 60000 });
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
      expect(result.retryAfter).toBeGreaterThan(0);
    });

    it("should sanitize keys", async () => {
      const result = await checkRateLimit("test$key.with.dots", { limit: 5, windowMs: 60000 });
      expect(result.allowed).toBe(true);
    });
  });

  describe("recordFailedAttempt and lockout", () => {
    it("should track failed attempts", async () => {
      await recordFailedAttempt("lockout-test-1", { lockoutThreshold: 3, lockoutDurationMs: 60000 });
      await recordFailedAttempt("lockout-test-1", { lockoutThreshold: 3, lockoutDurationMs: 60000 });
      const result = await recordFailedAttempt("lockout-test-1", { lockoutThreshold: 3, lockoutDurationMs: 60000 });
      expect(result.locked).toBe(true);
      expect(result.lockoutUntil).toBeInstanceOf(Date);
    });

    it("should lock out after threshold", async () => {
      // Make 3 failed attempts
      for (let i = 0; i < 3; i++) {
        await recordFailedAttempt("lockout-test-2", { lockoutThreshold: 3, lockoutDurationMs: 60000 });
      }

      // Next check should be locked
      const lockResult = await isLocked("lockout-test-2");
      expect(lockResult.locked).toBe(true);
      expect(lockResult.retryAfter).toBeGreaterThan(0);
    });
  });

  describe("clearRateLimit", () => {
    it("should clear rate limit data", async () => {
      await checkRateLimit("clear-test-1", { limit: 1, windowMs: 60000 });
      let result = await checkRateLimit("clear-test-1", { limit: 1, windowMs: 60000 });
      expect(result.allowed).toBe(false);

      await clearRateLimit("clear-test-1");
      result = await checkRateLimit("clear-test-1", { limit: 1, windowMs: 60000 });
      expect(result.allowed).toBe(true);
    });
  });
});