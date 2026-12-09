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

export async function deleteFromR2(key) {
  if (!key) return;
  try {
    const { S3Client, DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: "us-east-1",
      endpoint: env.R2_ENDPOINT,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    });
    await client.send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));
  } catch (error) {
    console.error("Failed to delete from R2:", error);
  }
}