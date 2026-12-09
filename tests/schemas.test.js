import { describe, it, expect } from "vitest";
import { z } from "zod";

describe("Zod Schemas", () => {
  describe("Register Schema", () => {
    // Zod v4: use pipe to chain transform + validation
    const emailSchema = z.string().transform(v => v.trim().toLowerCase()).pipe(z.string().email("Invalid email address").max(255));
    const registerSchema = z.object({
      name: z.string().min(2, "Name must be at least 2 characters").max(100).trim(),
      email: emailSchema,
      password: z.string().min(8, "Password must be at least 8 characters").max(128),
      phone: z.string().max(20).optional(),
      batch: z.coerce.number().int().min(1960).max(2030).optional(),
      branch: z.string().max(100).optional(),
    });

    it("should accept valid registration data", () => {
      const validData = {
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
        phone: "+1234567890",
        batch: 2020,
        branch: "Computer Science",
      };
      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject short names", () => {
      const data = { name: "J", email: "j@test.com", password: "password123" };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(false);
      expect(result.error.issues[0].message).toContain("at least 2");
    });

    it("should reject invalid emails", () => {
      const data = { name: "John", email: "invalid", password: "password123" };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should reject short passwords", () => {
      const data = { name: "John", email: "j@test.com", password: "short" };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(false);
      expect(result.error.issues[0].message).toContain("at least 8");
    });

    it("should reject future batches", () => {
      const data = { name: "John", email: "j@test.com", password: "password123", batch: 2050 };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should reject past batches before 1960", () => {
      const data = { name: "John", email: "j@test.com", password: "password123", batch: 1950 };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should trim and lowercase email", () => {
      const data = { name: "John", email: "  JOHN@EXAMPLE.COM  ", password: "password123" };
      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data.email).toBe("john@example.com");
    });
  });

  describe("Login Schema", () => {
    const loginSchema = z.object({
      email: z.string().email("Invalid email address"),
      password: z.string().min(1, "Password is required"),
    });

    it("should accept valid login data", () => {
      const result = loginSchema.safeParse({ email: "john@example.com", password: "password123" });
      expect(result.success).toBe(true);
    });

    it("should reject missing password", () => {
      const result = loginSchema.safeParse({ email: "john@example.com", password: "" });
      expect(result.success).toBe(false);
    });
  });

  describe("Profile Update Schema", () => {
    const profileUpdateSchema = z.object({
      name: z.string().min(1).max(100).optional(),
      phone: z.string().max(20).optional().nullable(),
      batch: z.number().int().min(1900).max(2100).optional().nullable(),
      course: z.string().max(100).optional().nullable(),
      branch: z.string().max(100).optional().nullable(),
      profile: z.object({
        company: z.string().max(100).optional().nullable(),
        designation: z.string().max(100).optional().nullable(),
        city: z.string().max(100).optional().nullable(),
        country: z.string().max(100).optional().nullable(),
        linkedin: z.string().url().optional().nullable(),
        bio: z.string().max(500).optional().nullable(),
        showInDirectory: z.boolean().optional(),
        showContact: z.boolean().optional(),
      }).optional(),
    });

    it("should accept valid profile updates", () => {
      const data = {
        name: "John Doe",
        phone: "+1234567890",
        batch: 2020,
        course: "BTech",
        branch: "CS",
        profile: {
          company: "Google",
          designation: "Engineer",
          city: "Bangalore",
          country: "India",
          linkedin: "https://linkedin.com/in/john",
          bio: "Software engineer",
          showInDirectory: true,
          showContact: false,
        },
      };
      const result = profileUpdateSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should reject invalid linkedin URL", () => {
      const data = { profile: { linkedin: "not-a-url" } };
      const result = profileUpdateSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should reject bio too long", () => {
      const data = { profile: { bio: "a".repeat(501) } };
      const result = profileUpdateSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("Life Request Schema", () => {
    const lifeRequestSchema = z.object({
      reference: z.string().max(100).trim().optional(),
      note: z.string().max(300).trim().optional(),
    });

    it("should accept valid life request", () => {
      const data = { reference: "REF123", note: "Please approve" };
      const result = lifeRequestSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it("should reject long reference", () => {
      const data = { reference: "a".repeat(101) };
      const result = lifeRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it("should reject long note", () => {
      const data = { note: "a".repeat(301) };
      const result = lifeRequestSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });

  describe("News/Event Schema", () => {
    const slugSchema = z.string().min(1).max(200).regex(/^[a-z0-9-]+$/);

    it("should accept valid slugs", () => {
      expect(slugSchema.safeParse("valid-slug").success).toBe(true);
      expect(slugSchema.safeParse("another-valid-slug-123").success).toBe(true);
    });

    it("should reject invalid slugs", () => {
      expect(slugSchema.safeParse("Invalid Slug").success).toBe(false);
      expect(slugSchema.safeParse("invalid_slug").success).toBe(false);
      expect(slugSchema.safeParse("UPPERCASE").success).toBe(false);
    });
  });
});