import { useEffect, useState, useRef } from "react";
import { api } from "../client";
export function useAccountCalls(account, setAccount, toast, page) {
  const [notice, alert] = useState(false),
    [now, tick] = useState(0);
  const email = account?.email;
  const version = useRef(0);
  useEffect(() => {
    if (!email) return;
    let active = true;
    tick(Date.now());
    const timer = setInterval(() => tick(Date.now()), 10000);
    async function refresh() {
      if (document.hidden && page !== "calls") return;
      const revision = ++version.current;
      try {
        const a = await api("me");
        if (active && a?.email === email && revision === version.current)
          setAccount((old) => ({ ...old, bookings: a.bookings }));
      } catch {}
    }
    if (page === "calls") refresh();
    const poll = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      clearInterval(poll);
      window.removeEventListener("focus", refresh);
    };
  }, [email, setAccount, page]);
  const zone = account?.schedule?.zone?.split(" ")[0] || "Asia/Kolkata";
  const fmt = (ms, opts) =>
    new Date(ms).toLocaleString("en-US", { ...opts, timeZone: zone });
  const time = (ms) => fmt(ms, { hour: "numeric", minute: "2-digit" });
  const records = {};
  const items = (account?.bookings || [])
    .map((b) => {
      const status =
        b.end <= now && b.status === "accepted" ? "completed" : b.status;
      if (status !== "pending") records[b.id] = { status };
      const day = fmt(b.start, { weekday: "short" });
      const range = time(b.start) + " – " + time(b.end);
      return {
        ...b,
        first: b.name.split(" ")[0],
        day,
        date: fmt(b.start, { day: "numeric" }),
        time: range,
        when:
          fmt(b.start, { weekday: "short", month: "short", day: "numeric" }) +
          " · " +
          range,
        zone,
        kind: b.type ? "Voice · 15 min" : "Video · 30 min",
        price: "₹" + b.price.toLocaleString("en-IN"),
        history: "Booking request",
        handle: b.email,
        expiry: Math.max(
          1,
          Math.ceil(
            (Math.min(b.created + 48 * 3600000, b.start) - now) / 3600000,
          ),
        ),
      };
    })
    .sort((a, b) => a.start - b.start);
  const next = items.find((b) => records[b.id]?.status === "accepted");
  const minutes = next ? Math.ceil((next.start - now) / 60000) : Infinity;
  const phase =
    minutes <= 0
      ? "live"
      : minutes <= 10
        ? "soon"
        : minutes <= 30
          ? "early"
          : "later";
  useEffect(() => {
    alert(phase !== "later");
  }, [phase, next?.id]);
  async function update(changes) {
    try {
      const a = await api("decide", {
        changes: Object.fromEntries(
          Object.entries(changes).map(([id, v]) => [id, v ?? null]),
        ),
      });
      version.current++;
      setAccount(a);
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    }
  }
  return {
    items,
    records,
    update,
    minutes,
    phase,
    notice,
    alert,
    next,
    countdown:
      minutes > 60
        ? Math.floor(minutes / 60) + "h " + (minutes % 60) + "m"
        : minutes + " min",
    join: () => {
      if (next && minutes <= 10)
        window.open("https://meet.jit.si/" + next.room, "_blank", "noopener");
    },
  };
}
