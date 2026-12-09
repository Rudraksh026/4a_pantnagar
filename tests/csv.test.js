import { describe, it, expect } from "vitest";

function sanitizeForCsv(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  // Prevent formula injection: prefix = + - @ with '
  if (/^[=+\-@]/.test(str.trim())) {
    return "'" + str;
  }
  // Escape double quotes and wrap in quotes if contains comma, newline, or double quote
  if (/[",\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

describe("CSV Formula Injection Protection", () => {
  it("should prefix formulas starting with =", () => {
    expect(sanitizeForCsv("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
  });

  it("should prefix formulas starting with +", () => {
    expect(sanitizeForCsv("+123")).toBe("'+123");
  });

  it("should prefix formulas starting with -", () => {
    expect(sanitizeForCsv("-123")).toBe("'-123");
  });

  it("should prefix formulas starting with @", () => {
    expect(sanitizeForCsv("@SUM(A1:A10)")).toBe("'@SUM(A1:A10)");
  });

  it("should escape double quotes", () => {
    expect(sanitizeForCsv('He said "hello"')).toBe('"He said ""hello"""');
  });

  it("should wrap values with commas in quotes", () => {
    expect(sanitizeForCsv("John, Doe")).toBe('"John, Doe"');
  });

  it("should wrap values with newlines in quotes", () => {
    expect(sanitizeForCsv("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');
  });

  it("should handle normal values without modification", () => {
    expect(sanitizeForCsv("Normal text")).toBe("Normal text");
    expect(sanitizeForCsv("123")).toBe("123");
  });

  it("should handle null and undefined", () => {
    expect(sanitizeForCsv(null)).toBe("");
    expect(sanitizeForCsv(undefined)).toBe("");
  });

  it("should handle numbers", () => {
    expect(sanitizeForCsv(123)).toBe("123");
    expect(sanitizeForCsv(12.5)).toBe("12.5");
  });

  it("should handle formula-like strings with leading spaces", () => {
    expect(sanitizeForCsv("  =SUM(A1)")).toBe("'  =SUM(A1)");
  });
});