import { TrendUp } from "@phosphor-icons/react/dist/csr/TrendUp";
import { TrendDown } from "@phosphor-icons/react/dist/csr/TrendDown";
import { Broadcast } from "@phosphor-icons/react/dist/csr/Broadcast";

const week = 7 * 24 * 60 * 60 * 1000;
const metrics = [
  ["live streams", () => false],
  ["video calls", (call) => call.type === 0],
  ["audio calls", (call) => call.type === 1],
  ["bookings", () => true],
];

export default function BookingStats({ items }) {
  const now = Date.now();
  return (
    <div className="stats">
      {metrics.map(([label, matches]) => {
        const calls = items?.filter(matches);
        const change =
          calls?.reduce((sum, { created }) => {
            const age = now - created;
            if (age < 0) return sum;
            return sum + (age < week ? 1 : age < 2 * week ? -1 : 0);
          }, 0) ?? 12;
        const Trend = change < 0 ? TrendDown : TrendUp;
        return (
          <section className="panel" key={label}>
            <div className="row">
              <Broadcast size={19} aria-hidden="true" />
              <div>
                Total {label}
                <h3>{(calls?.length ?? 1000).toLocaleString("en-US")}</h3>
              </div>
            </div>
            <span className={change < 0 ? "decrease" : undefined}>
              <Trend size={17} aria-hidden="true" />
              <strong>
                {change >= 0 ? "+" : ""}
                {change.toLocaleString("en-US")}
              </strong>{" "}
              from last week
            </span>
          </section>
        );
      })}
    </div>
  );
}
