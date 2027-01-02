"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { startSession } from "./auth";
import { connectDB } from "./db";
import { checkPassword } from "./token";
import { User } from "@/models";

export async function login(form: FormData) {
  await connectDB();
  const user = await User.findOne({ username: String(form.get("username") ?? "").trim() }).lean<any>();
  if (!user || !checkPassword(String(form.get("password") ?? ""), user.passwordHash)) redirect("/login?error=1");
  await startSession(String(user._id));
  redirect("/shop");
}
export async function logout() {
  const store = await cookies();
  store.delete("session");
  store.delete("inventory");
}
