import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { env } from "./env.js";
import { z } from "zod";

const r2Client = new S3Client({
  region: "us-east-1",
  endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
});

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const uploadSchema = z.object({
  folder: z.string().min(1).max(50),
  contentType: z.enum(ALLOWED_TYPES),
  size: z.number().int().positive().max(MAX_SIZE),
});

function generateKey(folder, contentType) {
  const ext = contentType === "image/jpeg" ? "jpg" : contentType === "image/png" ? "png" : "webp";
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 10);
  return `${folder}/${timestamp}-${random}.${ext}`;
}

export async function createUploadUrl({ folder, contentType, size }) {
  const validated = uploadSchema.parse({ folder, contentType, size });
  const key = generateKey(validated.folder, validated.contentType);

  const { url, fields } = await createPresignedPost(r2Client, {
    Bucket: env.R2_BUCKET,
    Key: key,
    Conditions: [
      ["content-length-range", 0, MAX_SIZE],
      ["eq", "$Content-Type", validated.contentType],
    ],
    Fields: {
      "Content-Type": validated.contentType,
    },
    Expires: 3600, // 1 hour
  });

  return {
    uploadUrl: url,
    fields,
    key,
    publicUrl: `${env.R2_PUBLIC_URL}/${key}`,
  };
}

export async function deleteObject(key) {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET,
      Key: key,
    })
  );
}

export { ALLOWED_TYPES, MAX_SIZE };