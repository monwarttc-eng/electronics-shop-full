import { createHash, timingSafeEqual } from "node:crypto";
import { grantInventoryAccess } from "@/lib/auth";

const same = (a: string, b: string) => {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
};

export async function POST(request: Request) {
  const user = process.env.INVENTORY_USER;
  const pass = process.env.INVENTORY_PASSWORD;
  if (!user || !pass) return new Response("Inventory access is not configured on this server.", { status: 403 });
  const body = await request.json().catch(() => null);
  const u = typeof body?.username === "string" ? body.username : "";
  const p = typeof body?.password === "string" ? body.password : "";
  if (!same(u, user) || !same(p, pass)) return new Response("Wrong username or password.", { status: 401 });
  await grantInventoryAccess();
  return new Response(null, { status: 204 });
}
