import { useState } from "react";
import { PaperPlaneTilt } from "@phosphor-icons/react/dist/csr/PaperPlaneTilt";
import { ImageSquare } from "@phosphor-icons/react/dist/csr/ImageSquare";
import { PushPin } from "@phosphor-icons/react/dist/csr/PushPin";
import { SealCheck } from "@phosphor-icons/react/dist/csr/SealCheck";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";

function Gallery({ extra = false }) {
  return (
    <div className={"gallery " + (extra ? "extra" : "")}>
      {Array.from({ length: extra ? 5 : 3 }, (_, i) => (
        <span key={i}>
          {i === 4 ? "+3" : <ImageSquare size={i ? 11 : 13} />}
        </span>
      ))}
    </div>
  );
}
function Plans() {
  const [plan, setPlan] = useState(""),
    [reminder, setReminder] = useState(false);
  return (
    <div className="plans">
      <div className="event">
        <small>UPCOMING EVENT</small>
        <h3>Live Q&A: Building a Slow Morning Routine</h3>Sun, Aug 24 · 7:00 PM
        <button onClick={() => setReminder(!reminder)}>
          {reminder ? "Reminder set" : "Set Reminder"}
        </button>
      </div>
      <div className="dots">▬ ● ●</div>
      <div className="between">
        <b>Subscriptions</b>
        <small>View all ›</small>
      </div>
      {[
        ["Community", 199, "Community posts & Lives"],
        ["Inner Circle", 599, "Everything + 1:1 access"],
      ].map(([title, price, detail]) => (
        <section className="plan" key={title}>
          <b>{title}</b>
          <div>
            <strong>₹{price}</strong> /mo
          </div>
          <p>{detail}</p>
          <button
            className="accent"
            aria-pressed={plan === title}
            onClick={() => setPlan(plan === title ? "" : title)}
          >
            {plan === title ? "Selected" : "Subscribe"}
          </button>
        </section>
      ))}
    </div>
  );
}
export default function Site({ user, name, photo, font, accent, editProfile }) {
  const [filter, select] = useState("All"),
    [status, notify] = useState("");
  async function share() {
    const url = location.origin + "/book?user=" + encodeURIComponent(user);
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied");
    } catch {
      notify(url);
    }
    setTimeout(() => notify(""), 2500);
  }
  return (
    <article
      className="panel site"
      style={{ "--accent": accent, fontFamily: font + " Variable" }}
    >
      <div className="address">
        <i />
        <i />
        <i />
        <span>creators.app/{user}</span>
      </div>
      <div className="siteBody">
        <header className="row">
          <button
            aria-pressed={filter !== "Members Only"}
            onClick={() => select("All")}
          >
            Home
          </button>
          <button
            aria-pressed={filter === "Members Only"}
            onClick={() => select("Members Only")}
          >
            Exclusive
          </button>
          <b>Log In</b>
          <button
            className="accent"
            onClick={(e) =>
              e.target
                .closest("article")
                .querySelector(".plans")
                .scrollIntoView({ block: "nearest" })
            }
          >
            Join
          </button>
          <button
            className="share"
            aria-label="Copy profile link"
            title="Copy profile link"
            onClick={share}
          >
            <PaperPlaneTilt size={10} />
          </button>
          {status && <span role="status">{status}</span>}
        </header>
        <div className="feed">
          <div>
            <section className="bio">
              <img className="cover" src="/cover.jpg" alt="Yoga at sunset" />
              <button className="portrait" title="Edit profile" aria-label="Edit profile" onClick={editProfile}>
                <img src={photo} alt="" />
              </button>
              <h2>
                {name} <SealCheck size={9} />
              </h2>
              <p>
                Yoga teacher & wellness coach · slow living advocate. Sharing
                what’s helping me build a life that feels good, one mindful step
                at a time <span>see more</span>
              </p>
              <div className="row">
                <b className="accent">Send Enquiry</b>
                <b>
                  Connect <CaretDown />
                </b>
              </div>
            </section>
            <section className="highlights">
              <b>Highlights</b>
              <div>
                {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map(
                  (x) => (
                    <span key={x}>
                      <img src="/mark.png" alt="" />
                      {x}
                    </span>
                  ),
                )}
              </div>
            </section>
          </div>
          <div className="posts">
            <div className="filters">
              {["All", "Members Only", "Public"].map((x) => (
                <button
                  key={x}
                  aria-pressed={filter === x}
                  onClick={() => select(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <h4>Recent</h4>
            {filter !== "Members Only" && (
              <section>
                <small>
                  <PushPin size={9} /> Pinned　1h ago
                </small>
                <Gallery extra />
                Sunday market haul + what’s in my studio bag this week
              </section>
            )}
            {filter !== "Public" && (
              <section>
                <small>2h ago</small>Three things I wish someone told me before
                my first year of teaching yoga: your body will not look like
                your students’ bodies, rest is a practice not a reward, and
                the...<b>see more</b>
              </section>
            )}
            {filter !== "Members Only" && (
              <section>
                <small>5h ago</small>
                <Gallery />
                Studio shoot
              </section>
            )}
          </div>
          <Plans />
        </div>
      </div>
    </article>
  );
}
