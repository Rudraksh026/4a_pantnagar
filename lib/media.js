import { env } from "./env.js";

export function mediaUrl(key) {
  if (!key) return null;
  return `${env.R2_PUBLIC_URL}/${key}`;
}

export function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}