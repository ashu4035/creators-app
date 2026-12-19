import "./preview.css";
import { api } from "../client";
import { useEffect, useState } from "react";
import "@fontsource-variable/figtree/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/urbanist/index.css";
import { ImageSquare } from "@phosphor-icons/react/dist/csr/ImageSquare";
import { CreditCard } from "@phosphor-icons/react/dist/csr/CreditCard";
import { LinkSimple } from "@phosphor-icons/react/dist/csr/LinkSimple";
const palette = {
  Purple: "#592eff",
  Charcoal: "#000100",
  Orange: "#ff4d00",
  Red: "#e9281f",
};
import Site from "./Site";
export default function Preview({ name, user, photo, account, back }) {
  const [font, choose] = useState(account?.profile?.font || "Geist"),
    [color, tint] = useState(account?.profile?.color || "Purple");
  const [error, fail] = useState(""),
    [busy, setBusy] = useState("");
  useEffect(() => {
    function restore(event) {
      if (event.persisted) setBusy("");
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  async function finish(action) {
    if (busy) return;
    fail("");
    setBusy(action);
    try {
      const profile = { name, user, photo, font, color };
      if (account) {
        if (
          Object.keys(profile).some(
            (key) => profile[key] !== account.profile?.[key],
          )
        ) {
          await api("profile", { profile }, AbortSignal.timeout(20000));
        }
      } else {
        localStorage.setItem(
          "creator",
          JSON.stringify({ name, user, font, color }),
        );
      }
      setBusy("opening");
      location.assign("/bookings");
    } catch (e) {
      fail(
        e.name === "TimeoutError" || e instanceof TypeError
          ? "We couldn’t confirm your save. Check your connection and try again."
          : e.message,
      );
      setBusy("");
    }
  }
  return (
    <main className="preview">
      <h1>Here's your website</h1>
      <p>Preview and customize the look — you can always change this later.</p>
      <div className="builder">
        <Site
          {...{ name, user, photo, font }}
          accent={palette[color]}
          editProfile={back}
        />
        <div className="stack" inert={!!busy}>
          <section className="panel stack">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>Color
            <div className="swatches">
              {Object.entries(palette).map(([key, bg]) => (
                <button
                  key={key}
                  aria-pressed={color === key}
                  onClick={() => tint(key)}
                >
                  <i style={{ background: bg }} />
                  {key}
                </button>
              ))}
            </div>
            Font
            {["Geist", "Figtree", "DM Sans", "Urbanist"].map((f) => (
              <button
                className="font"
                key={f}
                aria-pressed={font === f}
                style={{ fontFamily: f + " Variable" }}
                onClick={() => choose(f)}
              >
                <span>Aa</span>
                {f}
              </button>
            ))}
          </section>
          <section className="panel stack">
            <p>
              <ImageSquare />
              　Post exclusive content for your subscribers
            </p>
            <p>
              <CreditCard />
              　Sell memberships & one-off unlocks
            </p>
            <p>
              <LinkSimple />
              　Replace every other bio link with this one
            </p>
          </section>
        </div>
        <div className="row actions" aria-live="polite">
          {error && <p role="alert">{error}</p>}
          <button
            className="btn"
            disabled={!!busy}
            onClick={() => finish("complete")}
          >
            {busy === "complete"
              ? "Saving website…"
              : busy === "opening"
                ? "Opening dashboard…"
                : "Complete Building the Website"}
          </button>
          <button
            className="btn light"
            disabled={!!busy}
            onClick={() => finish("skip")}
          >
            {busy === "skip" ? "Saving profile…" : "Skip to Dashboard"}
          </button>
        </div>
      </div>
    </main>
  );
}
