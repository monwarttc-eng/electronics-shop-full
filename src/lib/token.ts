import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return same(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}
const mac = (data: string, secret: string) => createHmac("sha256", secret).update(data).digest("base64url");

export function sign(userId: string, secret: string, expires: number) {
  const data = `${userId}.${expires}`;
  return `${data}.${mac(data, secret)}`;
}
export function verify(token: string, secret: string, now = Date.now()): string | null {
  const [userId, expires, signature] = token.split(".");
  if (!signature || !same(Buffer.from(signature), Buffer.from(mac(`${userId}.${expires}`, secret)))) return null;
  return Number(expires) > now ? userId : null;
}
