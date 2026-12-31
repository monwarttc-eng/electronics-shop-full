import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "./db";
import { sign, verify } from "./token";
import { User } from "@/models";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
  return s;
};

export async function startSession(userId: string) {
  const maxAge = 60 * 60 * 12;
  (await cookies()).set("session", sign(userId, secret(), Date.now() + maxAge * 1000), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge, path: "/",
  });
}

// Call this in every page and server action that needs a signed-in user.
export async function requireUser(...roles: string[]) {
  const id = verify((await cookies()).get("session")?.value ?? "", secret());
  if (!id) redirect("/login");
  await connectDB();
  const user = await User.findById(id).lean<any>();
  if (!user) redirect("/login");
  if (roles.length && !roles.includes(user.role)) throw new Error("You do not have permission.");
  return user;
}
