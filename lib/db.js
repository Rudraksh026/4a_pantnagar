import mongoose from "mongoose";
import { getEnv } from "./env.js";

const globalForMongoose = globalThis;

if (!globalForMongoose.mongoose) {
  globalForMongoose.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (globalForMongoose.mongoose.conn) {
    return globalForMongoose.mongoose.conn;
  }

  if (!globalForMongoose.mongoose.promise) {
    // Read MONGODB_URI fresh each time to support test environments
    // where the URI may change after module load
    const { MONGODB_URI } = getEnv();
    globalForMongoose.mongoose.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
    }).then((mongoose) => {
      console.log("[db] Connected to MongoDB");
      return mongoose;
    });
  }

  try {
    globalForMongoose.mongoose.conn = await globalForMongoose.mongoose.promise;
  } catch (error) {
    globalForMongoose.mongoose.promise = null;
    throw error;
  }

  return globalForMongoose.mongoose.conn;
}

export function isConnected() {
  return mongoose.connection.readyState === 1;
}

// For testing: clear the cached connection to allow reconnection with different URI
export function clearConnectionCache() {
  globalForMongoose.mongoose.conn = null;
  globalForMongoose.mongoose.promise = null;
}