// Test setup file
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let mongoServer;

export async function setupTestDB() {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = "test-secret-key-minimum-32-chars-long";
  process.env.ADMIN_EMAIL = "admin@test.com";
  process.env.ADMIN_PASSWORD = "testpassword";
  process.env.R2_ACCOUNT_ID = "test";
  process.env.R2_ACCESS_KEY_ID = "test";
  process.env.R2_SECRET_ACCESS_KEY = "test";
  process.env.R2_BUCKET = "test";
  process.env.R2_PUBLIC_URL = "http://localhost";
  process.env.R2_ENDPOINT = "http://localhost";
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";

  await mongoose.connect(uri);
  return mongoServer;
}

export async function teardownTestDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

export async function clearTestDB() {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
}