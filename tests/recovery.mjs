import { test } from "node:test";
import assert from "node:assert/strict";
import { promisify } from "node:util";
import { scrypt } from "node:crypto";
import { requestReset, resetPassword } from "../app/api/creator/recovery.mjs";

test("reset links expire, cannot be reused and invalidate the session", async (t) => {
  process.env.RESEND_API_KEY = "test";
  process.env.RESET_FROM = "test@example.com";
  let link;
  t.mock.method(globalThis, "fetch", async (_, options) => {
    link = JSON.parse(options.body).text.match(/#([a-f0-9.]+)/)[1];
    return new Response("{}");
  });
  let data = { email: "test@example.com", session: "old" };
  const save = async (a) => {
    data = a;
  };
  const id = "a".repeat(64);
  assert.equal(await requestReset(data, id, save), undefined);
  assert.match(await requestReset(data, id, save), /wait/);
  const token = link.split(".")[1];
  const reset = (a, k) =>
    resetPassword(a, k, "Different!42", save, promisify(scrypt));
  assert.match(await reset(data, "invalid"), /invalid/);
  assert.match(
    await reset({ ...data, reset: { ...data.reset, sent: 0 } }, token),
    /expired/,
  );
  assert.equal(await reset(data, token), undefined);
  assert.equal(data.session, null);
  assert.equal(
    data.digest,
    (await promisify(scrypt)("Different!42", data.salt, 64)).toString("hex"),
  );
  assert.match(await reset(data, token), /invalid/);
});
