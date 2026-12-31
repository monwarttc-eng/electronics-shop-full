import { randomBytes, scryptSync } from "node:crypto";
import mongoose from "mongoose";

const { MONGODB_URI, ADMIN_USER, ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI || !ADMIN_USER || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8)
  throw new Error("Set MONGODB_URI, ADMIN_USER and ADMIN_PASSWORD (8+ characters) in .env.local");

await mongoose.connect(MONGODB_URI);
const salt = randomBytes(16).toString("hex");
await mongoose.connection.collection("users").updateOne(
  { username: ADMIN_USER },
  { $set: { passwordHash: `${salt}:${scryptSync(ADMIN_PASSWORD, salt, 64).toString("hex")}`, role: "admin" } },
  { upsert: true },
);
await mongoose.disconnect();
console.log("Admin user is ready.");
