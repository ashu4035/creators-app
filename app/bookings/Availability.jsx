import { Calendar as CalendarIcon } from "@phosphor-icons/react/dist/csr/Calendar";
import { CurrencyCircleDollar } from "@phosphor-icons/react/dist/csr/CurrencyCircleDollar";
import { useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import Calendar, { dates, initialBreak } from "./Calendar";
import Hours from "./Hours";
import "./availability.css";
const rules = ["15 min", "24 hours", "30 days ahead"];
export const defaults = {
  hours: [
    [
      [10, 13],
      [15, 18],
    ],
    [
      [10, 13],
      [14, 18],
    ],
    [[10, 18]],
    [
      [11, 13],
      [14, 18],
    ],
    [[10, 16]],
    [[11, 14]],
    [],
  ],
  blocks: [initialBreak],
  rules,
  zone: "Asia/Kolkata (IST)",
  rates: [1500, 800],
};
export default function Availability({
  data,
  patch,
  dirty,
  saving,
  save,
  navigate,
  pricing,
  account,
  edit,
  setEdit,
}) {
  const [calendar, show] = useState(false);
  return (
    <div className="availability stack">
      <button className="row back" onClick={() => navigate("calls")}>
        <ArrowLeft /> Bookings
      </button>
      <header className="between">
        <SettingsHeading />
        <div className="row tools">
          <select
            aria-label="Timezone"
            value={data.zone}
            onChange={(e) => patch({ zone: e.target.value })}
          >
            {[
              "Asia/Kolkata (IST)",
              "Europe/London",
              "America/New_York",
              "Asia/Singapore",
              "UTC",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button
            className="btn"
            disabled={saving || (!dirty && !(account && !account.schedule))}
            aria-busy={saving}
            onClick={() => save()}
          >
            {saving
              ? "Saving…"
              : pricing
                ? "Save pricing"
                : "Save availability"}
          </button>
        </div>
      </header>
      <nav aria-label="Booking settings" className="row settingsTabs">
        <button
          className="row"
          aria-pressed={!pricing}
          onClick={() => navigate("availability")}
        >
          <CalendarIcon size={15} />
          Availability
        </button>
        <button
          className="row"
          aria-pressed={pricing}
          onClick={() => navigate("pricing")}
        >
          <CurrencyCircleDollar size={15} />
          Pricing
        </button>
      </nav>
      {pricing ? (
        <section className="panel stack">
          {["Video · 30 min", "Voice · 15 min"].map((x, i) => (
            <label key={x} className="between">
              {x} · ₹
              <input
                type="number"
                min="0"
                value={data.rates[i]}
                onChange={(e) =>
                  patch({
                    rates: data.rates.map((v, j) =>
                      i === j ? Math.max(0, Math.round(+e.target.value)) : v,
                    ),
                  })
                }
              />
            </label>
          ))}
        </section>
      ) : (
        <div className="split">
          <div className="stack">
            <Hours
              edit={edit}
              setEdit={setEdit}
              hours={data.hours}
              change={(hours) => patch({ hours })}
            />
          </div>
          <div className="stack settings">
            <section className="panel stack">
              <h3>Unavailable days</h3>
              <p>
                No one can book you on these days. If your AI agent is on, it
                still takes brand calls.
              </p>
              {data.blocks.map((b) => (
                <div className="note row" key={b.start}>
                  <b>{dates(b)}</b>
                  <div>
                    <b>{b.note}</b>
                    <p>Unavailable all day</p>
                  </div>
                  <button
                    aria-label={"Remove " + b.note}
                    onClick={() =>
                      patch({ blocks: data.blocks.filter((x) => x !== b) })
                    }
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button className="btn light" onClick={() => show(true)}>
                Add unavailable days
              </button>
            </section>
            <section className="panel stack">
              <h3>Booking rules</h3>
              <p>Recommended settings — most creators keep these.</p>
              {[
                "Break between calls",
                "Notice before a booking",
                "Book up to",
              ].map((x, i) => (
                <label className="between" key={x}>
                  {x}
                  <select
                    value={data.rules[i]}
                    onChange={(e) =>
                      patch({
                        rules: data.rules.map((v, j) =>
                          i === j ? e.target.value : v,
                        ),
                      })
                    }
                  >
                    {[
                      [5, 10, 15, 30, 60],
                      [1, 6, 12, 24, 48],
                      [7, 14, 30, 60, 90],
                    ][i].map((n) => (
                      <option key={n}>
                        {n}
                        {[" min", " hours", " days ahead"][i]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button className="back" onClick={() => patch({ rules })}>
                Reset to recommended
              </button>
            </section>
            <section className="panel stack">
              <h3>Barter collaborations</h3>
              <p>
                Whether brands can offer you a product-exchange deal instead of
                a paid one — based on your Instagram follower count.
              </p>
              <b>●　Available to you — under 10,000 Instagram followers</b>
              <p>
                AI never takes a barter call, even if your AI agent is on.
                You’ll handle those yourself.
              </p>
            </section>
          </div>
        </div>
      )}
      {calendar && (
        <Calendar
          account={account}
          blocks={data.blocks}
          close={() => show(false)}
          add={(b) => {
            patch({ blocks: [...data.blocks, b] });
            show(false);
          }}
        />
      )}
    </div>
  );
}

export function SettingsHeading() {
  return (
    <div>
      <h1>Availability &amp; pricing</h1>
      <p>Set when people can book you, and what your calls cost.</p>
    </div>
  );
}
