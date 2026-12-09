import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import {
  sanitizeMongoInput,
  escapeRegex,
  sanitizeSearchQuery,
  sanitizeString,
  sanitizeEmail,
  sanitizeUrl,
  sanitizeSlug,
  sanitizeForQuery,
  assertNoForbiddenFields,
  FORBIDDEN_USER_FIELDS,
  FORBIDDEN_ADMIN_FIELDS,
} from "../lib/validation.js";

describe("Validation Utilities", () => {
  describe("sanitizeMongoInput", () => {
    it("should allow normal objects", () => {
      const input = { name: "John", age: 30 };
      const result = sanitizeMongoInput(input);
      expect(result).toEqual(input);
    });

    it("should reject keys starting with $", () => {
      const input = { $where: "malicious" };
      expect(() => sanitizeMongoInput(input)).toThrow("MongoDB operators not allowed");
    });

    it("should reject keys containing dots", () => {
      const input = { "field.name": "malicious" };
      expect(() => sanitizeMongoInput(input)).toThrow("dots not allowed");
    });

    it("should sanitize nested objects", () => {
      const input = { user: { name: "John", $gt: "malicious" } };
      expect(() => sanitizeMongoInput(input)).toThrow("MongoDB operators not allowed");
    });

    it("should sanitize arrays", () => {
      const input = { tags: ["tag1", { $ne: "malicious" }] };
      expect(() => sanitizeMongoInput(input)).toThrow("MongoDB operators not allowed");
    });

    it("should handle null and undefined", () => {
      expect(sanitizeMongoInput(null)).toBeNull();
      expect(sanitizeMongoInput(undefined)).toBeUndefined();
    });
  });

  describe("escapeRegex", () => {
    it("should escape regex special characters", () => {
      const input = "test.*+?^${}()|[]\\";
      const result = escapeRegex(input);
      expect(result).toBe("test\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\");
    });

    it("should handle normal strings", () => {
      const input = "normal string";
      expect(escapeRegex(input)).toBe("normal string");
    });

    it("should return non-strings as-is", () => {
      expect(escapeRegex(123)).toBe(123);
      expect(escapeRegex(null)).toBeNull();
    });
  });

  describe("sanitizeSearchQuery", () => {
    it("should escape regex and trim", () => {
      const result = sanitizeSearchQuery("  test.*  ");
      expect(result).toBe("test\\.\\*");
    });

    it("should limit length", () => {
      const longQuery = "a".repeat(150);
      const result = sanitizeSearchQuery(longQuery, 100);
      expect(result.length).toBe(100);
    });

    it("should handle empty/non-string input", () => {
      expect(sanitizeSearchQuery("")).toBe("");
      expect(sanitizeSearchQuery(null)).toBe("");
      expect(sanitizeSearchQuery(123)).toBe("");
    });
  });

  describe("sanitizeString", () => {
    it("should trim and limit length", () => {
      const result = sanitizeString("  hello world  ", 5);
      expect(result).toBe("hello");
    });

    it("should handle empty/non-string input", () => {
      expect(sanitizeString("")).toBe("");
      expect(sanitizeString(null)).toBe("");
      expect(sanitizeString(123)).toBe("");
    });
  });

  describe("sanitizeEmail", () => {
    it("should lowercase and trim valid emails", () => {
      expect(sanitizeEmail("  TEST@EXAMPLE.COM  ")).toBe("test@example.com");
    });

    it("should throw on invalid email", () => {
      expect(() => sanitizeEmail("invalid")).toThrow("Invalid email format");
      expect(() => sanitizeEmail("")).toThrow("Invalid email format");
    });
  });

  describe("sanitizeUrl", () => {
    it("should allow http and https", () => {
      expect(sanitizeUrl("https://example.com")).toBe("https://example.com");
      expect(sanitizeUrl("http://example.com")).toBe("http://example.com");
    });

    it("should allow mailto", () => {
      expect(sanitizeUrl("mailto:test@example.com")).toBe("mailto:test@example.com");
    });

    it("should reject invalid protocols", () => {
      expect(() => sanitizeUrl("ftp://example.com")).toThrow("Invalid URL protocol");
    });

    it("should reject invalid URLs", () => {
      expect(() => sanitizeUrl("not-a-url")).toThrow("Invalid URL format");
    });

    it("should return undefined for empty input", () => {
      expect(sanitizeUrl("")).toBeUndefined();
      expect(sanitizeUrl(null)).toBeUndefined();
    });
  });

  describe("sanitizeSlug", () => {
    it("should allow valid slugs", () => {
      expect(sanitizeSlug("valid-slug")).toBe("valid-slug");
      expect(sanitizeSlug("valid-slug-123")).toBe("valid-slug-123");
    });

    it("should reject invalid characters", () => {
      expect(() => sanitizeSlug("invalid slug")).toThrow("Slug must be lowercase alphanumeric");
      expect(() => sanitizeSlug("invalid_slug")).toThrow("Slug must be lowercase alphanumeric");
      expect(() => sanitizeSlug("UPPERCASE")).toThrow("Slug must be lowercase alphanumeric");
    });
  });

  describe("sanitizeForQuery", () => {
    it("should sanitize and filter allowed fields", () => {
      const input = { name: "John", email: "john@test.com", role: "admin" };
      const result = sanitizeForQuery(input, { allowedFields: ["name", "email"] });
      expect(result).toEqual({ name: "John", email: "john@test.com" });
    });

    it("should reject MongoDB operators even with allowedFields", () => {
      const input = { name: "John", $gt: "malicious" };
      expect(() => sanitizeForQuery(input, { allowedFields: ["name"] })).toThrow();
    });

    it("should reject MongoDB operators in nested objects", () => {
      const input = { name: "John", profile: { $where: "malicious" } };
      expect(() => sanitizeForQuery(input, { allowedFields: ["name", "profile"] })).toThrow();
    });
  });

  describe("assertNoForbiddenFields", () => {
    it("should throw when forbidden fields are present", () => {
      const input = { name: "John", role: "admin" };
      expect(() => assertNoForbiddenFields(input, FORBIDDEN_USER_FIELDS)).toThrow("role");
    });

    it("should not throw when forbidden fields are absent", () => {
      const input = { name: "John", email: "john@test.com" };
      expect(() => assertNoForbiddenFields(input, FORBIDDEN_USER_FIELDS)).not.toThrow();
    });

    it("should check nested objects", () => {
      const input = { name: "John", profile: { role: "admin" } };
      expect(() => assertNoForbiddenFields(input, FORBIDDEN_USER_FIELDS)).toThrow("role");
    });
  });
});