import "./preview.css";
import { useState } from "react";
import "@fontsource-variable/figtree/index.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/urbanist/index.css";
import { ImageSquare } from "@phosphor-icons/react/dist/csr/ImageSquare";
import { CreditCard } from "@phosphor-icons/react/dist/csr/CreditCard";
import { LinkSimple } from "@phosphor-icons/react/dist/csr/LinkSimple";
const palette = {
  Purple: "#592eff",
  Charcoal: "#353241",
  Orange: "#f67521",
  Red: "#db332e",
};
function Gallery() {
  return (
    <div className="gallery">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i}>
          <ImageSquare size={14} />
        </span>
      ))}
    </div>
  );
}
export default function Preview({ name, user, photo }) {
  const [font, choose] = useState("Geist"),
    [color, tint] = useState("Purple");
  function finish() {
    localStorage.setItem(
      "creator",
      JSON.stringify({ name, user, font, color }),
    );
    location.assign("/bookings");
  }
  return (
    <main className="preview">
      <h1>Here's your website</h1>
      <p>Preview and customize the look — you can always change this later.</p>
      <div className="builder">
        <article
          className="panel site"
          style={{ "--accent": palette[color], fontFamily: font + " Variable" }}
        >
          <div className="address">● ● ●　　 creators.app/{user}</div>
          <div className="between">
            <b>Home　　 Exclusive</b>
            <span>
              Log In　 <strong>Join</strong>
            </span>
          </div>
          <div className="feed">
            <div>
              <img className="cover" alt="" src="/cover.jpg" />
              <img className="portrait" src={photo} alt="" />
              <h2>{name}</h2>
              <p>
                Yoga teacher & wellness coach · slow living advocate. Sharing
                what’s helping me build a life that feels good, one mindful step
                at a time
              </p>
              <strong>Send Enquiry</strong>　 Connect<h3>Highlights</h3>Yoga　　
              Recipes　　 Studio　　 Q&A
            </div>
            <div>
              <strong>All</strong>　 Members Only　　 Public<h4>Recent</h4>
              Pinned　　 1h ago
              <Gallery />
              Sunday market haul + what’s in my studio bag this week
              <hr />
              2h ago
              <p>
                Three things I wish someone told me before my first year of
                teaching yoga: your body will not look like your students’
                bodies, rest is a practice not a reward, and the...
              </p>
              <hr />
              5h ago
              <Gallery />
              Studio shoot
            </div>
            <div>
              <div className="event">
                UPCOMING EVENT<h3>Live Q&A: Building a mindful practice</h3>Sun,
                Aug 24 · 7:00 PM
              </div>
              <h3>Exclusive content</h3>
              <strong>Join</strong>
            </div>
          </div>
        </article>
        <div className="stack">
          <section className="panel stack">
            <h2>Make it yours</h2>
            <p>Pick a look for your site. You can change this anytime.</p>Color
            <div className="row">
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
                Aa　　 {f}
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
        <div className="row actions">
          <button className="btn" onClick={finish}>
            Complete Building the Website
          </button>
          <a className="btn light" href="/bookings">
            Skip to Dashboard
          </a>
        </div>
      </div>
    </main>
  );
}

