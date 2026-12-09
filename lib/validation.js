/**
 * Security validation utilities
 * Prevents MongoDB operator injection and other common attacks
 */

/**
 * Recursively sanitize an object to prevent MongoDB operator injection
 * Rejects keys starting with '$' or containing '.'
 */
export function sanitizeMongoInput(obj, path = "") {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item, index) => sanitizeMongoInput(item, `${path}[${index}]`));
  }

  if (typeof obj === "object") {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Reject MongoDB operator keys
      if (key.startsWith("$")) {
        throw new Error(`Invalid field name: ${path ? path + "." : ""}${key} (MongoDB operators not allowed)`);
      }
      // Reject keys with dots (can be used for nested field manipulation)
      if (key.includes(".")) {
        throw new Error(`Invalid field name: ${path ? path + "." : ""}${key} (dots not allowed)`);
      }
      sanitized[key] = sanitizeMongoInput(value, `${path ? path + "." : ""}${key}`);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Escape regex special characters to prevent ReDoS
 */
export function escapeRegex(str) {
  if (typeof str !== "string") return str;
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Validate and sanitize a search query string
 * Escapes regex special characters to prevent ReDoS
 */
export function sanitizeSearchQuery(query, maxLength = 100) {
  if (!query || typeof query !== "string") return "";
  const trimmed = query.trim();
  if (trimmed.length > maxLength) {
    return escapeRegex(trimmed.slice(0, maxLength));
  }
  return escapeRegex(trimmed);
}

/**
 * Sanitize string input - trim and limit length
 */
export function sanitizeString(str, maxLength = 1000) {
  if (!str || typeof str !== "string") return "";
  return str.trim().slice(0, maxLength);
}

/**
 * Sanitize email - lowercase, trim, validate format
 */
export function sanitizeEmail(email) {
  if (!email || typeof email !== "string") {
    throw new Error("Invalid email format");
  }
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    throw new Error("Invalid email format");
  }
  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    throw new Error("Invalid email format");
  }
  return trimmed;
}

/**
 * Sanitize URL - validate format and allowed protocols
 */
export function sanitizeUrl(url, allowedProtocols = ["http:", "https:", "mailto:"]) {
  if (!url || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (!allowedProtocols.includes(parsed.protocol)) {
      throw new Error("Invalid URL protocol");
    }
    return trimmed;
  } catch (e) {
    if (e.message === "Invalid URL protocol") throw e;
    throw new Error("Invalid URL format");
  }
}

/**
 * Sanitize slug - lowercase alphanumeric with hyphens only
 * Rejects uppercase, underscores, spaces, and other special characters
 */
export function sanitizeSlug(slug) {
  if (!slug || typeof slug !== "string") {
    throw new Error("Slug must be lowercase alphanumeric with hyphens only");
  }
  const trimmed = slug.trim();
  if (!trimmed) {
    throw new Error("Slug must be lowercase alphanumeric with hyphens only");
  }
  // Check original input for invalid characters (before lowercasing)
  if (!/^[a-z0-9-]+$/i.test(trimmed)) {
    throw new Error("Slug must be lowercase alphanumeric with hyphens only");
  }
  // Ensure no uppercase letters in original
  if (trimmed !== trimmed.toLowerCase()) {
    throw new Error("Slug must be lowercase alphanumeric with hyphens only");
  }
  return trimmed;
}

/**
 * Sanitize object for safe use in MongoDB queries
 * Applies all sanitization rules
 */
export function sanitizeForQuery(obj, options = {}) {
  const { maxStringLength = 1000, allowedFields = null } = options;

  if (!obj || typeof obj !== "object") {
    return obj;
  }

  // First, check for MongoDB operators in the original object (before filtering)
  // This ensures operators are rejected even if not in allowedFields
  sanitizeMongoInput(obj);

  // If allowedFields is provided, filter
  let toSanitize = obj;
  if (allowedFields && Array.isArray(allowedFields)) {
    const filtered = {};
    for (const field of allowedFields) {
      if (field in obj) {
        filtered[field] = obj[field];
      }
    }
    toSanitize = filtered;
  }

  // Run sanitizeMongoInput again on filtered object (for nested objects)
  return sanitizeMongoInput(toSanitize);
}

/**
 * Validate that an object doesn't contain forbidden fields (mass assignment protection)
 */
export function assertNoForbiddenFields(obj, forbiddenFields = []) {
  if (!obj || typeof obj !== "object") return;

  for (const field of forbiddenFields) {
    if (field in obj) {
      throw new Error(`Field '${field}' is not allowed to be set by the client`);
    }
  }

  // Also check nested objects
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      assertNoForbiddenFields(value, forbiddenFields);
    }
  }
}

const FORBIDDEN_USER_FIELDS = [
  "role",
  "status",
  "membershipType",
  "lifeMemberId",
  "lifeMemberSince",
  "lifeRequest",
  "approvedAt",
  "approvedBy",
  "passwordHash",
  "createdAt",
  "updatedAt",
  "_id",
  "id",
];

const FORBIDDEN_ADMIN_FIELDS = [
  "passwordHash",
  "createdAt",
  "updatedAt",
  "_id",
  "id",
];

export { FORBIDDEN_USER_FIELDS, FORBIDDEN_ADMIN_FIELDS };