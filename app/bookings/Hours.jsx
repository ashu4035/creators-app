import { useState } from "react";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { Info } from "@phosphor-icons/react/dist/csr/Info";
import { Popover, TimePicker, time } from "./TimePicker";
const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
function range([a, b]) {
  return (
    ((a >= 12 && b < 24) || b < 12 ? time(a).slice(0, -3) : time(a)) +
    " – " +
    time(b)
  );
}
export function applySlot(hours, { i, index, a, b }) {
  const slots = hours[i].filter((_, j) => j !== index);
  if (a >= b || slots.some(([x, y]) => x < b && y > a)) return null;
  return hours.map((day, j) =>
    j === i ? [...slots, [a, b]].sort((x, y) => x[0] - y[0]) : day,
  );
}
export const slotError = "Choose a later end time and avoid overlapping hours.";
export default function Hours({ hours, change, edit, setEdit: set }) {
  const [anchor, attach] = useState(null),
    [copy, open] = useState(null),
    [targets, pick] = useState([]);
  function replace(i, slots) {
    change(hours.map((h, j) => (j === i ? slots : h)));
    if (edit?.i === i) set(null);
  }
  function confirm() {
    const next = applySlot(hours, edit);
    if (!next) return set({ ...edit, error: slotError });
    change(next);
    set(null);
  }
  const same = days.map(
    (_, i) =>
      i !== copy && JSON.stringify(hours[i]) === JSON.stringify(hours[copy]),
  );
  return (
    <section className="panel weekly">
      <h2>Weekly hours</h2>
      <p>
        Set when you’re free. Fans and brands book from these hours — you
        approve every request. Brand calls follow your AI agent’s hours while
        it’s on.
      </p>
      {days.map((day, i) => (
        <div className="day" key={day}>
          <label className="row">
            <input
              type="checkbox"
              checked={!!hours[i].length}
              onChange={(e) => replace(i, e.target.checked ? [[10, 18]] : [])}
            />
            {day}
          </label>
          <div className="slots row">
            {hours[i].length ? (
              hours[i].map((slot, index) => (
                <button
                  key={index}
                  className="slot"
                  onClick={() => set({ i, index, a: slot[0], b: slot[1] })}
                >
                  {range(slot)}
                </button>
              ))
            ) : (
              <p>Unavailable</p>
            )}
            {edit?.i === i ? (
              <div className="slotDraft">
                <div className="row editor">
                  <TimePicker
                    slots={hours[i]}
                    index={edit.index}
                    value={edit.a}
                    onChange={(a) => set({ ...edit, a, error: "" })}
                  />
                  –
                  <TimePicker
                    end
                    slots={hours[i]}
                    index={edit.index}
                    value={edit.b}
                    onChange={(b) => set({ ...edit, b, error: "" })}
                  />
                  <button
                    className="btn"
                    aria-label="Confirm hours"
                    onClick={confirm}
                  >
                    <Check />
                  </button>
                  <button aria-label="Cancel edit" onClick={() => set(null)}>
                    <X />
                  </button>
                </div>
                {edit.index >= 0 && (
                  <button
                    className="error"
                    onClick={() =>
                      replace(
                        i,
                        hours[i].filter((_, j) => j !== edit.index),
                      )
                    }
                  >
                    Remove hours
                  </button>
                )}
                {edit.error && <p className="error">{edit.error}</p>}
              </div>
            ) : (
              !!hours[i].length && (
                <button
                  className="slot add"
                  aria-label={"Add hours for " + day}
                  onClick={() => set({ i, index: -1, a: 19, b: 21 })}
                >
                  +
                </button>
              )
            )}
          </div>
          <button
            className="copy"
            disabled={!hours[i].length}
            aria-expanded={copy === i}
            aria-haspopup="dialog"
            onClick={(e) => {
              attach(e.currentTarget);
              open(copy === i ? null : i);
              pick([]);
            }}
          >
            Copy
          </button>
        </div>
      ))}
      <div className="note row">
        <Info size={18} />
        Changes to your hours only apply to new bookings — calls already booked
        won’t change. Every request needs your approval, and unanswered requests
        expire after 48h or 2h before the call.
      </div>
      {copy !== null && (
        <Popover
          role="dialog"
          aria-label="Copy hours"
          anchor={anchor}
          className="copyBox"
          close={() => open(null)}
        >
          <h3>Copy {days[copy]}’s hours to</h3>
          <p>{hours[copy].map(range).join(", ")}</p>
          {same.some(Boolean) && (
            <div className="note">
              {days
                .filter((_, j) => same[j])
                .map((x) => x.slice(0, 3))
                .join(", ")}{" "}
              already have these hours — nothing to copy there.
            </div>
          )}
          {days.map(
            (day, i) =>
              i !== copy && (
                <label className="row" key={day}>
                  <input
                    type="checkbox"
                    autoFocus={
                      i === same.findIndex((match, j) => !match && j !== copy)
                    }
                    disabled={same[i]}
                    checked={targets.includes(i)}
                    onChange={(e) =>
                      pick(
                        e.target.checked
                          ? [...targets, i]
                          : targets.filter((j) => j !== i),
                      )
                    }
                  />
                  {day}
                  <small>
                    {same[i]
                      ? "Same hours"
                      : !hours[i].length
                        ? "Turns it on"
                        : ""}
                  </small>
                </label>
              ),
          )}
          <p>Replaces the hours on the days you pick.</p>
          <div className="row">
            <button className="btn light" onClick={() => open(null)}>
              Cancel
            </button>
            <button
              className="btn"
              disabled={!targets.length}
              onClick={() => {
                change(
                  hours.map((h, i) => (targets.includes(i) ? hours[copy] : h)),
                );
                open(null);
              }}
            >
              Copy to{" "}
              {targets.length === 1
                ? days[targets[0]]
                : targets.length + " days"}
            </button>
          </div>
        </Popover>
      )}
    </section>
  );
}
