import { useState } from "react";
import Modal from "../Modal";
import { Calendar as CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { Warning } from "@phosphor-icons/react/dist/csr/Warning";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { X } from "@phosphor-icons/react/dist/csr/X";
const demoToday = Date.UTC(2026, 9, 12);
const day = 86400000;
const format = (t) =>
  new Date(t).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export const initialBreak = {
  start: Date.UTC(2026, 9, 15),
  end: Date.UTC(2026, 9, 18),
  note: "Travelling",
};
export function dates({ start, end }) {
  return (
    format(start).slice(5) +
    (start === end
      ? ""
      : "–" +
        (format(start).slice(5, 8) === format(end).slice(5, 8)
          ? new Date(end).getUTCDate()
          : format(end).slice(5)))
  );
}
export default function Calendar({ blocks, add, close, account }) {
  const now = new Date(),
    today = account
      ? Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
      : demoToday;
  const [month, move] = useState(
      account ? (now.getFullYear() - 2026) * 12 + now.getMonth() : 9,
    ),
    [start, from] = useState(),
    [end, to] = useState(),
    [note, write] = useState("");
  const first = Date.UTC(2026, month, 1),
    last = Date.UTC(2026, month + 1, 1),
    offset = (new Date(first).getUTCDay() + 6) % 7;
  const until = end || start,
    overlaps = blocks.some((b) => start <= b.end && until >= b.start);
  const conflicts = account
    ? account.bookings
        .filter((b) => b.status === "accepted")
        .map((b) => {
          const local = new Date(b.start).toLocaleString("sv-SE", {
            timeZone: account.schedule.zone.split(" ")[0],
          });
          return [
            (Date.parse(local.slice(0, 10) + "T00:00Z") -
              Date.UTC(2026, 9, 1)) /
              day +
              1,
            b.name,
            local.slice(11, 16) + " · " + (b.type ? "Voice" : "Video"),
          ];
        })
        .filter(
          ([n]) =>
            start <= Date.UTC(2026, 9, n) && Date.UTC(2026, 9, n) <= until,
        )
    : [
        [21, "Ananya Rao", "6:00 PM · Voice"],
        [22, "Mamaearth", "2:00 PM · Video"],
      ].filter(
        ([n]) => start <= Date.UTC(2026, 9, n) && Date.UTC(2026, 9, n) <= until,
      );
  return (
    <Modal
      className="wide daysDialog"
      label="Add unavailable days"
      close={close}
    >
      <header>
        <div className="between">
          <h2>Add unavailable days</h2>
          <button aria-label="Close" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <p>
          Pick the days you’re not available. No one can book you on these days.
        </p>
      </header>
      <section className="panel">
        <div className="between">
          <button
            aria-label="Previous month"
            disabled={first <= today}
            onClick={() => move(month - 1)}
          >
            <CaretLeft size={14} />
          </button>
          <b>
            {new Date(first).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </b>
          <button aria-label="Next month" onClick={() => move(month + 1)}>
            <CaretRight size={14} />
          </button>
        </div>
        <div className="calendar">
          {"Mo Tu We Th Fr Sa Su".split(" ").map((x) => (
            <small key={x}>{x}</small>
          ))}
          {Array.from({ length: (last - first) / day }, (_, i) => {
            let t = first + i * day;
            return (
              <button
                key={t}
                style={i ? {} : { gridColumn: offset + 1 }}
                disabled={
                  t < today || blocks.some((b) => b.start <= t && b.end >= t)
                }
                data-start={t === start}
                data-end={t === until}
                aria-pressed={t >= start && t <= until}
                onClick={() => {
                  if (!start || end || t < start) {
                    from(t);
                    to(null);
                  } else to(t);
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {blocks
          .filter((b) => b.start < last && b.end >= first)
          .map((b) => (
            <p key={b.start}>
              {dates(b)} is already unavailable ({b.note})
            </p>
          ))}
      </section>
      {start && (
        <b className="note row" aria-live="polite">
          <CalendarIcon size={14} />
          {format(start)}
          {until !== start && " – " + format(until)} ·{" "}
          {(until - start) / day + 1}{" "}
          {until === start ? "day unavailable" : "days unavailable"}
        </b>
      )}
      {overlaps && (
        <p className="error">These dates overlap an unavailable period.</p>
      )}
      <label className="stack">
        Note for yourself (optional)
        <input
          placeholder="Goa shoot"
          maxLength={80}
          value={note}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      {!!conflicts.length && (
        <section className="warning stack" aria-live="polite">
          <b className="row">
            <Warning size={15} />
            {conflicts.length} booked{" "}
            {conflicts.length === 1 ? "call falls" : "calls fall"} on these days
          </b>
          {conflicts.map(([n, name, time]) => (
            <p key={n + name + time}>
              <strong>{name}</strong> {format(Date.UTC(2026, 9, n))} · {time}
            </p>
          ))}
          <div>
            These calls stay booked. If you can’t make one, cancel it from
            Upcoming — they’ll get your booking link to pick another time.
          </div>
        </section>
      )}
      <div className="row end">
        <button className="btn light" onClick={close}>
          Cancel
        </button>
        <button
          className="btn"
          disabled={!start || overlaps}
          onClick={() =>
            add({ start, end: until, note: note || "Unavailable" })
          }
        >
          Add unavailable days
        </button>
      </div>
    </Modal>
  );
}
