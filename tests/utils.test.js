import { describe, it, expect } from "vitest";

describe("Slug Generation", () => {
  // Simple slugify function for testing
  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  it("should generate valid slugs", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("Test Article")).toBe("test-article");
    expect(slugify("Multiple   Spaces")).toBe("multiple-spaces");
  });

  it("should handle special characters", () => {
    expect(slugify("Hello! @#$% World")).toBe("hello-world");
    expect(slugify("Test & Article")).toBe("test-article");
  });

  it("should handle unicode", () => {
    expect(slugify("Café")).toBe("caf");
    expect(slugify(" naïve ")).toBe("nave");
  });

  it("should ensure uniqueness with counter", () => {
    const baseSlug = "test-article";
    const existing = new Set(["test-article", "test-article-1", "test-article-2"]);

    function generateUniqueSlug(base, existingSlugs) {
      let slug = base;
      let counter = 1;
      while (existingSlugs.has(slug)) {
        slug = `${base}-${counter}`;
        counter++;
      }
      return slug;
    }

    expect(generateUniqueSlug(baseSlug, existing)).toBe("test-article-3");
    expect(generateUniqueSlug("new-article", existing)).toBe("new-article");
  });
});

describe("YouTube URL Parsing", () => {
  function extractYouTubeId(url) {
    if (!url) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([^&\n?#]+)/,
      /youtube\.com\/shorts\/([^&\n?#]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  it("should extract ID from watch URLs", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://youtube.com/watch?v=dQw4w9WgXcQ&feature=share")).toBe("dQw4w9WgXcQ");
  });

  it("should extract ID from youtu.be URLs", () => {
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("should extract ID from embed URLs", () => {
    expect(extractYouTubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("should extract ID from shorts URLs", () => {
    expect(extractYouTubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("should return null for invalid URLs", () => {
    expect(extractYouTubeId("https://example.com")).toBeNull();
    expect(extractYouTubeId("")).toBeNull();
    expect(extractYouTubeId(null)).toBeNull();
  });
});

describe("Completeness Percentage", () => {
  function calculateCompleteness(user) {
    const fields = [
      "name", "email", "phone", "batch", "branch", "course",
      "profile.company", "profile.designation", "profile.city",
      "profile.country", "profile.linkedin", "profile.bio",
      "profile.photoKey"
    ];

    let completed = 0;
    for (const field of fields) {
      const value = field.split(".").reduce((obj, key) => obj?.[key], user);
      if (value && value !== "") completed++;
    }

    return Math.round((completed / fields.length) * 100);
  }

  it("should calculate 0% for empty profile", () => {
    const user = { name: "", email: "", profile: {} };
    expect(calculateCompleteness(user)).toBe(0);
  });

  it("should calculate 100% for complete profile", () => {
    const user = {
      name: "John",
      email: "john@test.com",
      phone: "1234567890",
      batch: "2020",
      branch: "CS",
      course: "BTech",
      profile: {
        company: "Google",
        designation: "Engineer",
        city: "Bangalore",
        country: "India",
        linkedin: "https://linkedin.com/in/john",
        bio: "Software engineer",
        photoKey: "photo.jpg",
      }
    };
    expect(calculateCompleteness(user)).toBe(100);
  });

  it("should calculate partial completeness", () => {
    const user = {
      name: "John",
      email: "john@test.com",
      phone: "",
      batch: "2020",
      branch: "",
      course: "",
      profile: {
        company: "Google",
        designation: "",
        city: "",
        country: "",
        linkedin: "",
        bio: "",
        photoKey: "",
      }
    };
    // name, email, batch, company = 4/13 ≈ 31%
    expect(calculateCompleteness(user)).toBe(31);
  });
});