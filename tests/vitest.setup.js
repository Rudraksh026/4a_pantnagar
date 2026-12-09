// Vitest setup file - runs before all tests
// Set up MongoDB Memory Server and test environment variables

import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer;

export async function setupGlobalTestDB() {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;
}

export async function teardownGlobalTestDB() {
  if (mongoServer) {
    await mongoServer.stop();
  }
}

// Set other test environment variables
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

// Initialize the global test DB synchronously for vitest
// Use a synchronous approach with a placeholder URI that will be replaced
// The actual MongoDB Memory Server is started in the first test that needs it
if (!process.env.MONGODB_URI) {
  process.env.MONGODB_URI = "mongodb://localhost:27017/test-placeholder";
}