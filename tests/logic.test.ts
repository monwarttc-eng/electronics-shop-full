import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPassword, hashPassword, sign, verify } from "../src/lib/token.ts";

test("password and session", () => {
  const stored = hashPassword("secret-pass");
  assert.ok(checkPassword("secret-pass", stored));
  assert.ok(!checkPassword("wrong", stored));
  const token = sign("u1", "k".repeat(32), 2000);
  assert.equal(verify(token, "k".repeat(32), 1000), "u1");
  assert.equal(verify(token, "k".repeat(32), 3000), null);
  assert.equal(verify(token.replace("u1", "u2"), "k".repeat(32), 1000), null);
});
