/**
 * Next.js-safe MongoDB singleton.
 * Reuses existing connection across hot-reloads in dev and across serverless invocations.
 */
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global._mongooseCache || { conn: null, promise: null };
if (!global._mongooseCache) {
  global._mongooseCache = cached;
}

export async function dbConnect(): Promise<void> {
  // Fast-path: Already fully connected
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("[MongoDB] MONGODB_URI not set — running without DB");
    return;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
        bufferCommands: true,
        maxPoolSize: 10,
      })
      .then((m) => {
        cached.conn = m;
        console.log("[MongoDB] Connected successfully (pool ready)");
        return m;
      })
      .catch((err) => {
        cached.promise = null; // Reset so next invocation can retry
        console.warn("[MongoDB] Connection attempt failed:", err.message);
        throw err;
      });
  }

  try {
    await cached.promise;
  } catch (_err) {
    // In-memory fallback will handle operations gracefully
  }
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
