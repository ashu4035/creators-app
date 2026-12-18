"use client";
import "./landing/landing.css";
import Auth from "./Auth";
import { useEffect, useState } from "react";
export default function Landing() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("signin") === "1")
      setOpen(true);
  }, []);
  function login() {
    setOpen(true);
  }
  return (
    <>
      <main className="landing">
        <header className="between">
          <i />
          <span>Nav 1　　 Nav 2　　 Nav 3　　 Nav 4</span>
          <div className="access">
            <button onClick={login}>Sign In</button>
            <button onClick={login}>Join as a Creator</button>
          </div>
        </header>
        <small>PLACEHOLDER EYEBROW TEXT</small>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p>
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>
        <button onClick={login}>Get Started</button>{" "}
        <a href="#image">Learn More</a>
        <div id="image">IMAGE PLACEHOLDER</div>
      </main>
      {open && <Auth close={() => setOpen(false)} />}
    </>
  );
}
