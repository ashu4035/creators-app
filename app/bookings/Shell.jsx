import { useEffect, useRef, useState } from "react";
import { CaretUp } from "@phosphor-icons/react/dist/csr/CaretUp";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { Calendar } from "@phosphor-icons/react/dist/csr/Calendar";
import { ChatCircleDots } from "@phosphor-icons/react/dist/csr/ChatCircleDots";
import { ChartBar } from "@phosphor-icons/react/dist/csr/ChartBar";
import { Handshake } from "@phosphor-icons/react/dist/csr/Handshake";
import { Lightning } from "@phosphor-icons/react/dist/csr/Lightning";
import { Images } from "@phosphor-icons/react/dist/csr/Images";
import { Wallet } from "@phosphor-icons/react/dist/csr/Wallet";
import { BookOpen } from "@phosphor-icons/react/dist/csr/BookOpen";
import { List } from "@phosphor-icons/react/dist/csr/List";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { X } from "@phosphor-icons/react/dist/csr/X";
import "./dashboard.css";
const groups = {
  Overview: [
    [House, "Home"],
    [Calendar, "Bookings"],
    [ChatCircleDots, "Messages"],
    [ChartBar, "Analytics"],
  ],
  Main: [
    [Handshake, "Brands & Work"],
    [Lightning, "DM Automation"],
    [Images, "Scheduling Posts"],
  ],
  More: [
    [Wallet, "Wallet & Earnings"],
    [BookOpen, "Learn & Earn"],
  ],
};
export function Shell({ children, navigate, toast, account }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!accountOpen) return;
    function outside(event) {
      if (!menuRef.current?.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [accountOpen]);
  const [open, toggle] = useState(false),
    [fallback, set] = useState({ user: "aanya", name: "Karina Dang" });
  useEffect(() => {
    const data = localStorage.getItem("creator");
    if (data) set(JSON.parse(data));
  }, []);
  const creator = account?.profile || fallback;
  function go(page) {
    setAccountOpen(false);
    toggle(false);
    navigate(page);
  }
  return (
    <div className="dashboard">
      <button
        className="mobile row"
        aria-expanded={open}
        onClick={() => toggle(true)}
      >
        <List size={24} />
        Creators.app
      </button>
      <button
        className={open ? "shade open" : "shade"}
        aria-label="Close navigation"
        disabled={!open}
        onClick={() => toggle(false)}
      />
      <aside className={open ? "open" : ""}>
        <div className="row logo">
          <i />
          Creators.app
          <button
            aria-label="Close"
            className="mobile"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <section>
          <small>Your website</small>
          <button className="row box" onClick={() => go("profile")}>
            <b className="avatar">
              {creator.user === "aanya"
                ? "AK"
                : creator.user.slice(0, 2).toUpperCase()}
            </b>
            <span>creators.app/{creator.user}</span>
            <CaretDown />
          </button>
        </section>
        {Object.entries(groups).map(([title, items]) => (
          <section key={title}>
            <small>{title}</small>
            {items.map(([Icon, label]) => (
              <button
                className={"row nav " + (label === "Bookings" ? "active" : "")}
                key={label}
                onClick={() => {
                  if (label === "Home" || label === "Bookings")
                    go(label === "Home" ? "intro" : "calls");
                  else toast(label + " is outside this preview.");
                }}
              >
                <Icon />
                {label}
                {!account && label === "Brands & Work" && <em>3</em>}
              </button>
            ))}
          </section>
        ))}
        <div
          className="accountMenu"
          ref={menuRef}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setAccountOpen(false);
              menuRef.current.querySelector(".account").focus();
            }
          }}
        >
          <button
            className="row box account"
            aria-label="Account options"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen(!accountOpen)}
          >
            <b className="avatar">
              {creator.name
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </b>
            <span>
              {creator.name}
              <p>{account?.email || "karinadang.design@gmail.com"}</p>
            </span>
            <span className="accountArrows" aria-hidden="true">
              <CaretUp size={16} />
              <CaretDown size={16} />
            </span>
          </button>
          {accountOpen && (
            <div className="accountOptions">
              <button onClick={() => go("profile")}>Website preview</button>
              <button onClick={() => go("availability")}>
                Availability &amp; pricing
              </button>
              <button onClick={() => go("logout")}>Sign out</button>
            </div>
          )}
        </div>
      </aside>
      <main className="workspace">{children}</main>
    </div>
  );
}
export function Intro({ setup }) {
  return (
    <div className="stack intro">
      <header>
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </header>
      <div className="hero">
        <div className="stack">
          <b className="eyebrow">BOOKINGS · 1:1 CALLS</b>
          <h2>
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <button className="btn" onClick={setup}>
            Set up bookings <ArrowUpRight size={16} />
          </button>
          <small>
            Takes about 3 minutes. Nothing goes live until you share your link.
          </small>
        </div>
        <div className="visual" aria-hidden>
          <div className="panel">
            <div className="between">
              <b className="avatar">P</b>
              <div>
                <b>Priya Sharma</b>
                <p>Video · 30 min · Thu 4:00 PM</p>
              </div>
              <b>₹1,500</b>
            </div>
            <div className="row">
              <span className="btn light">Decline</span>
              <span className="btn">Accept</span>
            </div>
          </div>
          <b className="tag">
            <Handshake /> Nike wants a collab call
          </b>
        </div>
      </div>
      <section className="panel steps">
        <div className="between eyebrow">
          GET STARTED · 2 STEPS <span>━━　━━　 0 of 2 done</span>
        </div>
        <div className="columns">
          <div className="stack">
            <b>1</b>
            <h3>Set your hours & prices</h3>
            <p>
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <button className="btn" onClick={setup}>
              <Calendar /> Set hours & prices
            </button>
          </div>
          <div className="stack">
            <b>2</b>
            <h3>
              Let AI take brand calls　<small>Optional</small>
            </h3>
            <p>
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
