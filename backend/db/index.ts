import mongoose from "mongoose";
import { getMongoUri } from "@backend/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as unknown as { __mysticalMongoose?: MongooseCache };
const cache: MongooseCache = globalForMongoose.__mysticalMongoose ?? {
  conn: null,
  promise: null,
};
globalForMongoose.__mysticalMongoose = cache;

/**
 * Lazily connects to MongoDB on first database call.
 * Throws EnvConfigError(503) if MONGODB_URI is not configured yet.
 */
export async function connectDb(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const uri = getMongoUri();
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }
  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
}

export function serializeDoc<T extends Record<string, unknown>>(
  doc: T | null | undefined,
): (Omit<T, "_id" | "__v"> & { id: string }) | null {
  if (!doc) return null;
  const maybeDoc = doc as unknown as { toObject?: () => Record<string, unknown> };
  const raw = typeof maybeDoc.toObject === "function" ? maybeDoc.toObject() : { ...doc };
  const rawId = raw._id ?? raw.id;
  delete raw._id;
  delete raw.__v;
  // Convert nested BSON ObjectIds & Dates into plain JSON primitives for React Server -> Client props
  const plain = JSON.parse(JSON.stringify(raw)) as Omit<T, "_id" | "__v">;
  return {
    ...plain,
    id: rawId ? String(rawId) : "",
  };
}
