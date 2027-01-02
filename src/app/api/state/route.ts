import { logout } from "@/lib/actions";
import { hasInventoryAccess, requireUser } from "@/lib/auth";
import { State } from "@/models";

export async function GET() {
  await requireUser();
  const state = await State.findById("shop").lean<any>();
  return Response.json({
    version: state?.version ?? 0,
    data: state?.data ?? null,
    canInventory: await hasInventoryAccess(),
  });
}

export async function PUT(request: Request) {
  await requireUser();
  const { version, data } = await request.json();
  if (!Number.isInteger(version) || typeof data !== "string") return new Response("Bad request", { status: 400 });
  try {
    const parsed = JSON.parse(data);
    if (parsed.app !== "shop-manager" || ![parsed.P, parsed.T, parsed.C, parsed.S, parsed.claims].every(Array.isArray)) throw 0;
  } catch {
    return new Response("Bad data", { status: 400 });
  }
  if (version === 0) {
    try {
      await State.create({ _id: "shop", version: 1, data });
    } catch (error: any) {
      if (error.code === 11000) return new Response("Conflict", { status: 409 });
      throw error;
    }
  } else {
    const result = await State.updateOne({ _id: "shop", version }, { data, version: version + 1 });
    if (!result.modifiedCount) return new Response("Conflict", { status: 409 });
  }
  return Response.json({ version: version + 1 });
}

export async function DELETE() {
  await logout();
  return new Response(null, { status: 204 });
}
