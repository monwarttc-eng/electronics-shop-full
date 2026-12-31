import mongoose from "mongoose";

const cache = globalThis as unknown as { db?: Promise<typeof mongoose> };

export function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing in .env.local");
  cache.db ??= mongoose.connect(process.env.MONGODB_URI).catch((error) => {
    cache.db = undefined;
    throw error;
  });
  return cache.db;
}
