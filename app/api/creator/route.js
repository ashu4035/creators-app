import { get, head, put } from "@vercel/blob";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { NextResponse } from "next/server";
import { slots } from "../../slots";
import { requestReset, resetPassword } from "./recovery.mjs";
const hash = (x) => createHash("sha256").update(x).digest("hex");
const random = () => randomBytes(32).toString("hex");
const scope = (globalThis.creatorStore ??= new Map());
const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const error = (error, status = 400) => json({ error }, status);
async function read(key) {
  if (!process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN)
    return scope.get(key) || {};
  // Compressed JSON responses can carry a different HTTP ETag. Use the
  // storage revision for writes and check it on both sides of the read.
  let before;
  try {
    before = await head(key);
  } catch (e) {
    const result = await get(key, { access: "private", useCache: false });
    if (!result) return {};
    throw e;
  }
  const result = await get(key, { access: "private", useCache: false });
  const data = await new Response(result.stream).json();
  const after = await head(key);
  if (before.etag !== after.etag) throw Error("Concurrent update");
  return { data, etag: after.etag };
}
async function write(key, data, etag) {
  const body = JSON.stringify(data);
  if (!process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
    if (scope.get(key)?.etag !== etag) throw Error("conflict");
    scope.set(key, { data: JSON.parse(body), etag: random() });
    return;
  }
  const options = {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/octet-stream",
    ifMatch: etag,
  };
  try {
    await put(key, body, options);
  } catch (err) {
    // A failed response can follow a successful write. Never overwrite a newer revision.
    await new Promise((resolve) => setTimeout(resolve, 900));
    const latest = await read(key);
    if (JSON.stringify(latest.data) === body) return;
    if (latest.etag !== etag) throw err;
    await put(key, body, options);
  }
}
const validUser = (u) =>
  typeof u === "string" && /^[a-z0-9_][a-z0-9._]{0,39}$/.test(u);
const validEmail = (e) =>
  typeof e === "string" && e.length < 255 && /^[^\s@]+@[^\s@]+\.\w+$/.test(e);
export async function POST(req) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    (req.headers.get("origin") &&
      new URL(req.headers.get("origin")).host !== req.headers.get("host"))
  )
    return error("Invalid origin", 403);
  try {
    const {
      action,
      email,
      password,
      profile,
      schedule,
      user,
      request,
      changes,
      resetKey,
    } = await req.json();
    const token = req.cookies.get("creator_session")?.value || "";
    const auth = ["login", "signup", "lookup", "forgot"].includes(action);
    const resetting = action === "resetPassword";
    if (
      resetting &&
      (typeof resetKey !== "string" ||
        !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(resetKey))
    )
      return error("Invalid reset link. Please request another.");
    const guest = ["public", "request", "status"].includes(action);
    if (auth && !validEmail(email)) return error("Invalid email");
    if (guest && !validUser(user)) return error("Invalid creator");
    const id = resetting
      ? resetKey.split(".")[0]
      : auth
        ? hash(email.trim().toLowerCase())
        : guest
          ? (await read("names/" + user + ".json")).data?.id
          : token.split(".")[0];
    if (!id || !/^[0-9a-f]{64}$/.test(id))
      return guest ? error("Unknown creator", 404) : json(null);
    const key = "accounts/" + id + ".json";
    const { data: a, etag } = await read(key);
    const save = (value) => write(key, value, etag);
    if (action === "forgot" || resetting) {
      const issue = resetting
        ? await resetPassword(
            a,
            resetKey.split(".")[1],
            password,
            save,
            promisify(scrypt),
          )
        : await requestReset(a, id, save);
      return issue ? error(issue) : json({ ok: true });
    }
    for (const b of a?.bookings || []) {
      if (
        b.status === "pending" &&
        Date.now() >= Math.min(b.start, b.created + 48 * 3600000)
      )
        b.status = "expired";
    }
    if (action === "lookup") return json({ exists: !!a });
    if (auth) {
      if (
        typeof password !== "string" ||
        password.length > 256 ||
        password.length < 8
      )
        return error("Incorrect password or invalid length.");
      if (action === "signup" && a) return error("Account already exists.");
      const salt = a?.salt || random();
      const digest = await promisify(scrypt)(password, salt, 64);
      if (
        action === "login" &&
        (!a || !timingSafeEqual(digest, Buffer.from(a.digest, "hex")))
      )
        return error("Incorrect password. Try again.", 401);
      const session = id + "." + random();
      await write(
        key,
        {
          ...(a || {
            email,
            salt,
            digest: digest.toString("hex"),
            bookings: [],
          }),
          session: hash(session),
          expires: Date.now() + 604800000,
        },
        etag,
      );
      const res = json({ profile: !!a?.profile });
      res.cookies.set("creator_session", session, {
        httpOnly: true,
        secure: !!process.env.VERCEL,
        sameSite: "lax",
        path: "/",
        maxAge: 604800,
      });
      return res;
    }
    if (guest) {
      if (a?.profile?.user !== user) return error("Unknown creator", 404);
      if (!a.schedule) return error("Bookings are not open yet.");
      if (action === "status") {
        const b = a.bookings.find((b) => b.id === request.id);
        if (!b) return error("Unknown request", 404);
        const { status, start, end, room, response } = b;
        return json({
          status,
          start,
          end,
          response,
          room:
            status === "accepted" &&
            Date.now() >= start - 600000 &&
            Date.now() < end
              ? room
              : null,
        });
      }
      const times = slots(a.schedule, a.bookings);
      if (action === "public")
        return json({
          profile: a.profile,
          times,
          rates: a.schedule.rates,
          zone: a.schedule.zone,
        });
      const { name, email: fan, start, type, message } = request;
      if (
        !validEmail(fan) ||
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 60 ||
        typeof message !== "string" ||
        message.length > 300 ||
        ![0, 1].includes(type) ||
        !times.includes(start)
      )
        return error("Invalid request or slot no longer available.");
      const created = Date.now();
      const booking = {
        id: random(),
        created,
        start,
        type,
        name: name.trim(),
        email: fan,
        message,
        price: a.schedule.rates[type],
        status: "pending",
        end: start + (type ? 15 : 30) * 60000,
        room: random(),
      };
      a.bookings.push(booking);
      await write(key, a, etag);
      return json({ id: booking.id });
    }
    if (!a || a.session !== hash(token) || a.expires < Date.now())
      return json(null);
    if (action === "logout") {
      a.session = null;
      await write(key, a, etag);
      const res = json({ ok: true });
      res.cookies.set("creator_session", "", {
        path: "/",
        maxAge: 0,
        httpOnly: true,
        secure: !!process.env.VERCEL,
        sameSite: "lax",
      });
      return res;
    }
    if (action === "profile") {
      const { user, name, photo, color, font } = profile;
      if (
        !validUser(user) ||
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 100 ||
        typeof photo !== "string" ||
        photo.length > 700000 ||
        !/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(photo)
      )
        return error("Check your name, username and photo.");
      const path = "names/" + user + ".json";
      const existing = await read(path);
      if (existing.data && existing.data.id !== id)
        return error("Username is taken. Choose another.");
      if (!existing.data) await write(path, { id });
      a.profile = {
        user,
        name,
        photo,
        color: String(color).slice(0, 15),
        font: String(font).slice(0, 20),
      };
    } else if (action === "schedule") {
      if (
        schedule.hours?.length !== 7 ||
        schedule.rates?.length !== 2 ||
        !schedule.rates.every((n) => Number.isSafeInteger(n) && n >= 0) ||
        !schedule.hours.every(
          (h) =>
            Array.isArray(h) &&
            h.length <= 48 &&
            h.every(
              ([s, e]) =>
                Number.isFinite(s) &&
                Number.isFinite(e) &&
                s >= 0 &&
                s < e &&
                e <= 24,
            ),
        ) ||
        schedule.blocks.length > 365 ||
        !Array.isArray(schedule.rules)
      )
        return error("Invalid availability");
      slots(schedule, []);
      a.schedule = schedule;
    } else if (action === "decide") {
      for (const [id, change] of Object.entries(changes)) {
        const item = a.bookings.find((b) => b.id === id);
        const status = change?.status || "pending";
        if (
          !item ||
          !(
            {
              pending: ["accepted", "declined"],
              accepted: ["cancelled"],
              declined: ["pending"],
            }[item.status] || []
          ).includes(status)
        )
          return error("Booking changed. Reload and retry.");
        item.status = status;
        item.response =
          status === "declined"
            ? {
                reason: change.reason,
                message: change.message,
                link: change.link,
              }
            : null;
      }
    } else if (action !== "me") return error("Invalid action");
    if (action !== "me") await write(key, a, etag);
    if (action === "profile") return json({ ok: true });
    return json({
      email: a.email,
      profile: a.profile,
      schedule: a.schedule,
      bookings: a.bookings,
    });
  } catch (e) {
    console.error(
      "Creator storage",
      e.name,
      String(e.message)
        .replace(/[\w.-]{20,}/g, "…")
        .slice(0, 160),
    );
    return error("Unable to update. Refresh and retry.", 409);
  }
}
