import { useEffect, useState } from "react";
import { Calendar } from "@phosphor-icons/react/dist/csr/Calendar";
import { CreditCard } from "@phosphor-icons/react/dist/csr/CreditCard";
import { Clock } from "@phosphor-icons/react/dist/csr/Clock";
import { VideoCamera } from "@phosphor-icons/react/dist/csr/VideoCamera";
import { Phone } from "@phosphor-icons/react/dist/csr/Phone";
import { TrendUp } from "@phosphor-icons/react/dist/csr/TrendUp";
import { Broadcast } from "@phosphor-icons/react/dist/csr/Broadcast";
import { DotsThree } from "@phosphor-icons/react/dist/csr/DotsThree";
import { Sparkle } from "@phosphor-icons/react/dist/csr/Sparkle";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import Modal from "../Modal";
import "./calls.css";
const fixtures = [
  [
    "Priya Sharma",
    "Thu",
    8,
    "4:00 – 4:30 PM",
    "priya.wellness",
    "First-time booking",
    22,
    "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
  ],
  [
    "Rohan Mehta",
    "Fri",
    9,
    "11:00 – 11:15 AM",
    "rohan.lifts",
    "Booked 2 calls before",
    40,
    "Can we talk about my training schedule?",
  ],
  ["Kabir Singh", "Today", 5, "4:00 – 4:30 PM"],
  ["Ananya Rao", "Wed", 7, "6:00 – 6:15 PM"],
  ["Meera Iyer", "Sat", 10, "12:00 – 12:30 PM"],
];
const demoCalls = fixtures.map(
  ([name, day, date, time, handle, history, expiry, message], id) => ({
    id,
    name,
    first: name.split(" ")[0],
    day,
    date,
    time,
    handle,
    history,
    expiry,
    message,
    when: day + ", Oct " + date + " · " + time,
    kind: id % 2 ? "Voice · 15 min" : "Video · 30 min",
    price: id % 2 ? "₹800" : "₹1,500",
  }),
);
export function useCalls() {
  const [records, set] = useState({}),
    [minutes, count] = useState(135),
    [notice, alert] = useState(false),
    [lobby, join] = useState(false);
  useEffect(() => {
    set(JSON.parse(localStorage.getItem("requests") || "{}"));
    const mode = new URLSearchParams(location.search).get("call");
    const minute = 60000;
    const demo = mode === "soon" || mode === "live";
    const stored = Number(sessionStorage.getItem("kabirStart"));
    const start = demo
      ? Date.now() + (mode === "soon" ? 10 : 0) * minute
      : stored || Date.now() + 135 * minute;
    if (!demo) sessionStorage.setItem("kabirStart", String(start));
    function tick() {
      count(Math.ceil((start - Date.now()) / minute));
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const phase =
    minutes <= -30
      ? "ended"
      : minutes <= 0
        ? "live"
        : minutes <= 10
          ? "soon"
          : minutes <= 30
            ? "early"
            : "later";
  const countdown =
    minutes > 60
      ? Math.floor(minutes / 60) + "h " + (minutes % 60) + "m"
      : minutes + " min";
  useEffect(() => {
    alert(["early", "soon", "live"].includes(phase));
    if (phase === "ended") join(false);
  }, [phase]);
  function update(changes) {
    let next = { ...records, ...changes };
    localStorage.setItem("requests", JSON.stringify(next));
    set(next);
  }
  return {
    records,
    update,
    phase,
    minutes,
    countdown,
    notice,
    alert,
    lobby,
    join,
  };
}
export function Reminder({ model }) {
  const { phase, minutes, notice, alert, lobby, join, records } = model,
    live = phase === "live";
  const [snooze, remind] = useState(null);
  useEffect(() => {
    if (live || lobby || phase === "ended") {
      remind(null);
      return;
    }
    if (!snooze) return;
    const timer = setTimeout(
      () => {
        remind(null);
        alert(true);
      },
      Math.max(0, snooze + 300000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [snooze, live, lobby, alert, phase]);
  if (records[2]?.status === "cancelled" || phase === "ended") return null;
  if (lobby)
    return (
      <Modal label="Call lobby" close={() => join(false)}>
        <h2>Kabir Singh · Video · 30 min</h2>
        <div className="lobby">K</div>
        <p>Demo lobby · Camera and microphone are off.</p>
        <button className="btn" onClick={() => join(false)}>
          Leave lobby
        </button>
      </Modal>
    );
  if (!notice || (model.items && !model.next)) return null;
  const caller = model.next || demoCalls[2];
  return (
    <section className="panel stack reminder" aria-label="Call reminder">
      <div className="reminderHeader">
        {avatar(caller)}
        <div aria-live="polite">
          <small className={live ? "error" : ""}>
            {live ? "● LIVE NOW" : "STARTS IN " + minutes + " MIN"}
          </small>
          <h3>
            {live
              ? caller.first + " is waiting — your call has started"
              : "Your call with " + caller.first + " is coming up"}
          </h3>
          <p>
            {caller.name} · {caller.kind}
          </p>
        </div>
        <button
          aria-label="Close reminder"
          onClick={() => {
            remind(null);
            alert(false);
          }}
        >
          ✕
        </button>
      </div>
      <div className="row">
        <button
          className="btn light"
          onClick={() => {
            alert(false);
            if (!live) remind(Date.now());
          }}
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          className={"btn " + (live ? "red" : "")}
          disabled={phase === "early"}
          onClick={() => {
            alert(false);
            join(true);
          }}
        >
          <VideoCamera size={14} /> {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </section>
  );
}
function Decline({ call, close, confirm }) {
  const reasons = [
    "I’m not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
  ];
  const [reason, select] = useState(reasons[0]),
    [message, write] = useState(""),
    [link, share] = useState(true);
  const { first, when, kind, price } = call;
  return (
    <Modal className="wide decline" label="Decline request" close={close}>
      <div className="between">
        <h2>Decline {first}’s request?</h2>
        <button onClick={close}>✕</button>
      </div>
      <p>
        {when} · {kind} · {price}
      </p>
      <b>Reason</b>
      <div className="row choices">
        {reasons.map((x) => (
          <button
            key={x}
            className={"btn " + (reason === x ? "" : "light")}
            onClick={() => select(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <label htmlFor="message">
        Message for {first} <small>(optional)</small>
      </label>
      <p>{first} will see this. A short note on why helps.</p>
      <textarea
        id="message"
        maxLength={300}
        placeholder={
          "e.g. “So sorry " +
          first +
          ", I’m travelling that day — would love to chat another time!”"
        }
        rows={3}
        value={message}
        onChange={(e) => write(e.target.value)}
      />
      <small style={{ textAlign: "right" }}>{message.length} / 300</small>
      <label className="row">
        <input
          type="checkbox"
          checked={link}
          onChange={(e) => share(e.target.checked)}
        />
        <span>
          Send my booking link so {first} can pick another time
          <p>They’ll see your open times for the next 30 days.</p>
        </span>
      </label>
      <div className="note">
        {call.email
          ? "No payment was collected."
          : first + " gets " + price + " back automatically."}{" "}
        The slot opens up for others.
      </div>
      <div className="row end">
        <button className="btn light" onClick={close}>
          Cancel
        </button>
        <button
          className="btn red"
          onClick={() => confirm({ reason, message, link })}
        >
          Decline request
        </button>
      </div>
    </Modal>
  );
}
function Deadline({ hours }) {
  return (
    <span className="pill deadline">
      <Clock size={10} /> Respond in {hours}h
    </span>
  );
}
function avatar(c) {
  return (
    <span className="callInitial" aria-hidden="true">
      {c.first[0].toUpperCase()}
    </span>
  );
}
export default function Calls({ model, manage, toast }) {
  const { records, update, phase, minutes, countdown, join, alert } = model;
  const calls = model.items || demoCalls;
  const activeId = model.items ? model.next?.id : 2;
  const [modal, open] = useState(""),
    [current, select] = useState(calls[0]),
    [menu, toggle] = useState(null);
  const pending = calls.filter((c) => c.expiry && !records[c.id]),
    upcoming = calls
      .filter(
        (c) =>
          (!c.expiry &&
            !records[c.id] &&
            !(c.id === activeId && phase === "ended")) ||
          records[c.id]?.status === "accepted",
      )
      .sort((a, b) => (model.items ? a.start - b.start : a.date - b.date));
  const close = () => open(""),
    live = phase === "live",
    ready = phase === "soon" || live,
    next = upcoming[0];
  async function act(c, status, extra) {
    if ((await update({ [c.id]: { status, ...extra } })) === false) return;
    close();
    toast(
      status === "accepted"
        ? "Request accepted · " + c.name
        : model.items
          ? "Request declined · " + c.first
          : "Request declined · " + c.first + " is refunded " + c.price,
      status === "declined" ? c.id : null,
    );
  }
  function details(c) {
    select(c);
    open("details");
  }
  function actions(c) {
    return (
      <div className="row">
        <button
          className="btn light"
          onClick={() => {
            select(c);
            open("decline");
          }}
        >
          Decline
        </button>
        <button className="btn" onClick={() => act(c, "accepted")}>
          Accept
        </button>
      </div>
    );
  }
  function enter() {
    alert(false);
    join(true);
  }
  return (
    <div className="calls">
      <header className="between">
        <div>
          <h1>Bookings</h1>
          <p>
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>
        <button className="btn light" onClick={manage}>
          <Calendar size={16} />
          Manage availability & Pricing
        </button>
      </header>
      <div className="stats">
        {["live streams", "video calls", "audio calls", "bookings"].map(
          (label) => (
            <section className="panel" key={label}>
              <div className="row">
                <Broadcast size={19} aria-hidden="true" />
                <div>
                  Total {label}
                  <h3>
                    {model.items
                      ? calls.filter(
                          (b) =>
                            label === "bookings" ||
                            (label === "video calls" && b.type === 0) ||
                            (label === "audio calls" && b.type === 1),
                        ).length
                      : "1,000"}
                  </h3>
                </div>
              </div>
              <span>
                {model.items ? (
                  "Last 7 days · " +
                  calls.filter(
                    (b) =>
                      b.created > Date.now() - 604800000 &&
                      (label === "bookings" ||
                        (label === "video calls" && !b.type) ||
                        (label === "audio calls" && b.type)),
                  ).length
                ) : (
                  <>
                    <TrendUp size={17} aria-hidden="true" />{" "}
                    <strong>+12</strong> from last week
                  </>
                )}
              </span>
            </section>
          ),
        )}
      </div>
      <div className="split">
        <div className="stack">
          <button className="past" onClick={() => open("past")}>
            Past calls <CaretRight />
          </button>
          <div className="between">
            <b className="eyebrow">NEEDS YOUR RESPONSE　{pending.length}</b>
            <small>
              {model.items
                ? "Unanswered requests expire after 48h or at the call start"
                : "Unanswered requests expire after 48h, or 2h before the call"}
            </small>
          </div>
          {pending.map((c) => (
            <section className="panel request stack" key={c.id}>
              <div className="between">
                <div className="row">
                  {avatar(c)}
                  <div>
                    <div className="row">
                      <h3>{c.name}</h3>
                      <span className="pill">{c.kind}</span>
                    </div>
                    <p>
                      {c.email || "@" + c.handle} · {c.history}
                    </p>
                  </div>
                </div>
                <div className="price">
                  <h3>{c.price}</h3>
                  <Deadline hours={c.expiry} />
                </div>
              </div>
              <div>
                <Calendar />　{c.when}
              </div>
              {c.id === 0 && (
                <span className="pill">
                  <Clock /> 1 other request for this time · the first one you
                  accept gets the slot
                </span>
              )}
              <div className="between">
                <button onClick={() => details(c)}>
                  View details <CaretRight />
                </button>
                {actions(c)}
              </div>
            </section>
          ))}
          {!pending.length && <p>No pending requests.</p>}
          <b className="eyebrow">UPCOMING　{upcoming.length}</b>
          <section className="panel upcoming">
            {upcoming.map((c) => (
              <div className="row call" key={c.id}>
                <b className="date">
                  {c.day}
                  <strong>{c.date}</strong>
                </b>
                {avatar(c)}
                <div>
                  <b>{c.name}</b>
                  <p>
                    {(c.type ?? c.id % 2) ? <Phone /> : <VideoCamera />}{" "}
                    {c.time} · {c.kind} · {c.price}
                  </p>
                </div>
                <div className="row more">
                  {c.id === activeId && phase === "soon" && (
                    <span className="pill countdown">
                      <Clock /> Starts in {countdown}
                    </span>
                  )}
                  {c.id === activeId && live && (
                    <span className="pill liveBadge">● Live</span>
                  )}
                  {c.id === activeId && ready ? (
                    <button
                      className={"btn " + (live ? "red" : "")}
                      onClick={enter}
                    >
                      <VideoCamera /> {live ? "Join now" : "Join"}
                    </button>
                  ) : (
                    <button onClick={() => details(c)}>
                      {c.id === activeId ? "Starts in " + countdown : "Details"}
                    </button>
                  )}
                  <button
                    aria-label={"More for " + c.name}
                    onClick={() => toggle(menu === c.id ? null : c.id)}
                  >
                    <DotsThree size={20} />
                  </button>
                  {menu === c.id && (
                    <button
                      className="btn red cancelAll"
                      onClick={() => {
                        toggle(null);
                        open("cancel");
                      }}
                    >
                      Cancel all upcoming calls
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!next && <p className="note">No upcoming calls.</p>}
          </section>
        </div>
        <div className="stack">
          {next && (
            <section className="panel stack next">
              <div className="between">
                <span className="nextLabel">
                  {next.id === activeId && live ? "Live now" : "Next call"}
                </span>
                <span>
                  {next.id === activeId
                    ? live
                      ? minutes === 0
                        ? "Started now"
                        : "Started " + -minutes + " min ago"
                      : "in " + countdown
                    : next.day}
                </span>
              </div>
              <div className="row">
                {avatar(next)}
                <div>
                  <h3>{next.name}</h3>
                  <p>
                    {next.day} · {next.time.split(" –")[0]}{" "}
                    {next.time.slice(-2)} · {next.kind}
                  </p>
                </div>
              </div>
              <button
                className={"btn " + (live ? "red" : "light")}
                disabled={next.id !== activeId || !ready}
                onClick={enter}
              >
                {next.id === activeId && live ? "Join now" : "Join call"}
              </button>
              <small>
                {next.id === activeId && live
                  ? next.first + " is waiting for you."
                  : next.id === activeId && ready
                    ? model.items
                      ? "Opens Jitsi in a new tab."
                      : "Check your camera and mic in the lobby before Kabir joins."
                    : "You can join 10 minutes before the call."}
              </small>
            </section>
          )}
          {!model.items && (
            <div className="panel row ai">
              <Sparkle size={16} />
              <span>
                Your AI agent spoke with 2 brands — Zomato and Lenskart
              </span>
              <button onClick={() => open("brands")}>
                View all <CaretRight size={12} />
              </button>
            </div>
          )}
        </div>
      </div>
      {modal === "details" && (
        <Modal label="Call details" className="drawer" close={close}>
          {(dismiss) => (
            <>
              <div className="detailHeader">
                {avatar(current)}
                <div>
                  <h2>{current.name}</h2>
                  {current.handle && (
                    <p>
                      {current.email ||
                        "@" + current.handle + " · Fan since Aug 2026"}
                    </p>
                  )}
                  {current.history && (
                    <div className="detailTags">
                      <span className="pill">{current.history}</span>
                      {pending.some((b) => b.id === current.id) && (
                        <Deadline hours={current.expiry} />
                      )}
                    </div>
                  )}
                </div>
                <button aria-label="Close" onClick={dismiss}>
                  ✕
                </button>
              </div>
              {[
                [
                  "Call",
                  current.kind.replace(" ·", " call ·"),
                  (current.type ?? current.id % 2) ? Phone : VideoCamera,
                ],
                [
                  "When",
                  current.when + " " + (current.zone || "IST"),
                  Calendar,
                ],
                [
                  "Payment",
                  current.price + (model.items ? " · Not collected" : " paid"),
                  CreditCard,
                ],
              ].map(([key, text, Icon]) => (
                <div className="detailField" key={key}>
                  <Icon size={16} />
                  <div>
                    <p>{key}</p>
                    <b>{text}</b>
                    {key === "When" &&
                      current.id === 0 &&
                      pending.some((b) => b.id === current.id) && (
                        <p>
                          1 other request for this time — the first one you
                          accept gets the slot
                        </p>
                      )}
                    {key === "Payment" &&
                      !model.items &&
                      pending.some((b) => b.id === current.id) && (
                        <p>
                          Held safely until you accept. Refunded to{" "}
                          {current.first} automatically if you decline.
                        </p>
                      )}
                  </div>
                </div>
              ))}
              {pending.some((b) => b.id === current.id) && (
                <>
                  <div className="note">
                    Message from {current.first}
                    <p>“{current.message}”</p>
                  </div>
                  {actions(current)}
                </>
              )}
            </>
          )}
        </Modal>
      )}
      {modal === "decline" && (
        <Decline
          call={current}
          close={close}
          confirm={(extra) => act(current, "declined", extra)}
        />
      )}
      {modal === "cancel" && (
        <Modal label="Cancel upcoming calls" close={close}>
          <h2>Cancel all upcoming calls?</h2>
          <p>
            This will remove all {upcoming.length} scheduled calls from
            Upcoming.
          </p>
          <button
            className="btn red"
            onClick={async () => {
              if (
                (await update(
                  Object.fromEntries(
                    upcoming.map((c) => [c.id, { status: "cancelled" }]),
                  ),
                )) === false
              )
                return;
              close();
              toast("Upcoming calls cancelled");
            }}
          >
            Cancel all upcoming calls
          </button>
          <button onClick={close}>Keep calls</button>
        </Modal>
      )}
      {["past", "brands"].includes(modal) && (
        <Modal label="Call history" close={close}>
          {modal === "brands" ? (
            <>
              <h2>Brand calls</h2>Zomato · Lenskart
            </>
          ) : (
            <>
              <h2>Past calls</h2>
              {!model.items && <p>Rohan Mehta · Voice · 15 min · ₹800</p>}
              {model.items &&
                !calls.some((c) =>
                  ["declined", "cancelled", "completed", "expired"].includes(
                    records[c.id]?.status,
                  ),
                ) && <p>No past calls.</p>}
              {calls
                .filter((c) =>
                  ["declined", "cancelled", "completed", "expired"].includes(
                    records[c.id]?.status,
                  ),
                )
                .map((c) => (
                  <p key={c.id}>
                    {c.name} · {records[c.id].status}
                  </p>
                ))}
            </>
          )}
          <button onClick={close}>Close</button>
        </Modal>
      )}
    </div>
  );
}
