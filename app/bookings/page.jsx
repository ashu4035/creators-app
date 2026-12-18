"use client";
import { useEffect, useState, useRef } from "react";
import { LinkSimple } from "@phosphor-icons/react/dist/csr/LinkSimple";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Shell, Intro } from "./Shell";
import Availability, { defaults } from "./Availability";
import Calls, { Reminder, useCalls } from "./Calls";
import { applySlot, slotError } from "./Hours";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import Modal from "../Modal";
function DashboardSkeleton({ name }) {
  return (
    <section
      className="dashboardLoading"
      aria-label="Loading dashboard"
      aria-busy="true"
    >
      <h1>Good afternoon, {name}</h1>
      <p>Here’s what’s happening with your page today.</p>
      <div aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((id) => (
          <div key={id}>
            <i />
            <i />
            {id >= 4 && (
              <>
                <i />
                <i />
                <i />
                <i />
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
export default function Bookings() {
  const model = useCalls();
  const [page, route] = useState("intro"),
    [loading, setLoading] = useState(true),
    [name, setName] = useState("Aanya"),
    [edit, setEdit] = useState(null),
    [saved, store] = useState(defaults),
    [data, set] = useState(defaults),
    [pending, ask] = useState(""),
    [saving, busy] = useState(false),
    [message, notify] = useState(null),
    [preview, show] = useState(false);
  const timer = useRef(),
    draftHours = edit ? applySlot(data.hours, edit) : data.hours,
    draft = { ...data, hours: draftHours },
    dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useEffect(() => {
    const stored = localStorage.getItem("schedule");
    if (stored) {
      store(JSON.parse(stored));
      set(JSON.parse(stored));
    }
    const target = location.hash.slice(1);
    route(
      ["availability", "pricing", "calls", "intro"].includes(target)
        ? target
        : stored
          ? "calls"
          : "intro",
    );
    const creator = JSON.parse(localStorage.getItem("creator") || "null");
    if (creator?.name) setName(creator.name.split(" ")[0]);
    // Simulate the initial dashboard fetch in this local preview.
    const load = setTimeout(() => setLoading(false), 750);
    return () => {
      clearTimeout(load);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    function guard(e) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function toast(text, undoId = null) {
    notify({
      text,
      undoId,
      success: undoId !== null || text.includes("saved"),
    });
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => notify(null),
      undoId !== null ? 8000 : 3200,
    );
  }
  function go(next) {
    setEdit(null);
    ask("");
    if (next === "profile" || next === "logout") {
      setTimeout(
        () => location.assign(next === "profile" ? "/profile" : "/"),
        50,
      );
      return;
    }
    route(next);
    if (location.hash !== "#" + next) history.pushState(null, "", "#" + next);
    window.scrollTo(0, 0);
  }
  function navigate(next) {
    if (saving || page === next) return;
    if (dirty) ask(next);
    else go(next);
  }
  useEffect(() => {
    function syncHash() {
      const target = location.hash.slice(1) || "intro";
      if (["availability", "pricing", "calls", "intro"].includes(target)) {
        if (dirty || saving) history.replaceState(null, "", "#" + page);
        navigate(target);
      }
    }
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  });
  async function save(next) {
    if (!draftHours) {
      ask("");
      setEdit({ ...edit, error: slotError });
      document.querySelector(".slotDraft")?.scrollIntoView({ block: "center" });
      return;
    }
    busy(true);
    ask("");
    await new Promise((resolve) => setTimeout(resolve, 700));
    try {
      localStorage.setItem("schedule", JSON.stringify(draft));
      setEdit(null);
      store(draft);
      set(draft);
      if (next) go(next);
      toast(
        page === "pricing"
          ? "Pricing saved"
          : "Availability saved · Your booked calls stay as they are",
      );
    } catch {
      toast("Could not save changes. Check browser storage.");
    } finally {
      busy(false);
    }
  }
  return (
    <Shell navigate={navigate} toast={toast}>
      <Reminder model={model} />
      {loading ? (
        <DashboardSkeleton name={name} />
      ) : page === "intro" ? (
        <Intro setup={() => navigate("availability")} />
      ) : page === "calls" ? (
        <Calls
          model={model}
          manage={() => navigate("availability")}
          toast={toast}
        />
      ) : (
        <fieldset
          disabled={saving}
          style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
        >
          <Availability
            {...{ data, dirty, saving, save, navigate, edit, setEdit }}
            pricing={page === "pricing"}
            patch={(changes) => set({ ...data, ...changes })}
          />
        </fieldset>
      )}
      {pending && (
        <Modal
          className="unsaved"
          label="Unsaved changes"
          close={() => ask("")}
        >
          <h2>Save changes to {page}?</h2>
          <p>
            {pending === "pricing"
              ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
              : page === "availability"
                ? "You changed your weekly hours. If you leave now, these changes won’t be saved."
                : "You changed your prices. If you leave now, these changes won’t be saved."}
          </p>
          <div className="row">
            <button
              className="btn light"
              onClick={() => {
                set(saved);
                go(pending);
              }}
            >
              Discard
            </button>
            <button className="btn" onClick={() => save(pending)}>
              {pending === "pricing" ? "Save availability" : "Save and leave"}
            </button>
          </div>
          <button onClick={() => ask("")}>
            {pending === "pricing" ? "Stay on Availability" : "Keep editing"}
          </button>
        </Modal>
      )}
      {!loading && page !== "intro" && (
        <div className="floating row panel">
          <LinkSimple size={18} />
          <div>
            <small>Your booking page</small>
            <br />
            <b>creator.link/aisha</b>
          </div>
          <button
            className="btn light"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  "https://creator.link/aisha",
                );
                toast("Booking link copied");
              } catch {
                toast("creator.link/aisha");
              }
            }}
          >
            Copy
          </button>
          <button className="btn" onClick={() => show(true)}>
            <ArrowUpRight /> Open
          </button>
        </div>
      )}
      {preview && (
        <Modal label="Booking page" close={() => show(false)}>
          <h2>Your booking page</h2>
          <p>{saved.zone}</p>
          <b>Video · 30 min · ₹{saved.rates[0]}</b>
          <b>Voice · 15 min · ₹{saved.rates[1]}</b>
          {saved.hours.map((h, i) => (
            <div key={i}>
              {"Mon Tue Wed Thu Fri Sat Sun".split(" ")[i]}　
              {h
                .map((pair) =>
                  pair
                    .map((t) => Math.floor(t) + (t % 1 ? ":30" : ":00"))
                    .join(" – "),
                )
                .join(", ") || "Unavailable"}
            </div>
          ))}
          <button className="btn" onClick={() => show(false)}>
            Close
          </button>
        </Modal>
      )}
      {message && (
        <div
          role="status"
          className={message.success ? "toast row saved" : "toast"}
        >
          {message.success && <Check size={16} />}
          {message.text}
          {message.undoId !== null && (
            <button
              onClick={() => {
                model.update({ [message.undoId]: undefined });
                toast("Request restored");
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </Shell>
  );
}
