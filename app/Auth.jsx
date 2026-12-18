"use client";
import { useEffect, useState } from "react";
import { DeviceMobile } from "@phosphor-icons/react/dist/csr/DeviceMobile";
import { Envelope } from "@phosphor-icons/react/dist/csr/Envelope";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { AppleLogo } from "@phosphor-icons/react/dist/csr/AppleLogo";
import { GoogleLogo } from "@phosphor-icons/react/dist/csr/GoogleLogo";
import "./auth.css";
import { api } from "./client";
const titles = {
  login: "Enter your password",
  signup: "Create a password",
  otp: "Enter verification code",
  inbox: "Check your inbox",
  reset: "Reset your password",
};
import Modal from "./Modal";
export default function Auth({ close }) {
  const [step, set] = useState("email"),
    [contact, update] = useState(""),
    [value, enter] = useState(""),
    [error, fail] = useState(""),
    [show, reveal] = useState(false),
    [timer, tick] = useState(30);
  const phone = step === "phone",
    start = phone || step === "email",
    otp = step === "otp",
    login = step === "login",
    signup = step === "signup",
    inbox = step === "inbox";
  useEffect(() => {
    if (otp && timer) {
      let t = setTimeout(() => tick(timer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [otp, timer]);
  function go(next) {
    set(next);
    fail("");
    enter("");
    reveal(false);
    tick(30);
  }
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (
        !phone &&
        !otp &&
        contact.trim().toLowerCase() !== "aanya@example.com"
      ) {
        const email = contact.trim().toLowerCase();
        if (start)
          return go(
            (await api("lookup", { email })).exists ? "login" : "signup",
          );
        if (login || signup) {
          if (
            signup &&
            !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(value)
          )
            return fail("Use 8+ characters, a letter, a number and a symbol.");
          const result = await api(step, { email, password: value });
          location.assign(result.profile ? "/bookings" : "/profile");
          return;
        }
      }
      if (phone)
        return /^(?:91)?\d{10}$/.test(contact.replace(/[ +()-]/g, ""))
          ? go("otp")
          : fail("Please enter a valid mobile number.");
      if (start)
        return /^[^\s@]+@[^\s@]+\.\w+$/.test(contact)
          ? go(
              contact.toLowerCase() === "aanya@example.com"
                ? "login"
                : "signup",
            )
          : fail("Please enter a valid email address.");
      if (inbox) return go("login");
      if (step === "reset") return go("inbox");
      if (otp && value !== "482916")
        return fail("That code didn't match. Try again.");
      if (login && value !== "Creator@1")
        return fail("Incorrect password. Try again or reset it.");
      if (signup && !/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(value))
        return fail(
          "Password must be 8+ characters and include a letter, a number, and a symbol.",
        );
      location.assign("/profile");
    } catch (err) {
      fail(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      label="Sign in or sign up"
      className={"signin " + (start ? "welcome" : "")}
      close={close}
    >
      <section className="card">
        <form className="stack" onSubmit={submit}>
          {start ? (
            <>
              <img className="brand" src="/mark.png" alt="" />
              <div>
                <h1>Welcome to Creators.app</h1>
                <p>Please sign in or sign up below.</p>
              </div>
              <div className="between">
                <label htmlFor="identity">
                  {phone ? "Mobile number" : "Email"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    update("");
                    go(phone ? "email" : "phone");
                  }}
                >
                  {phone ? (
                    <>
                      <Envelope /> Use Email
                    </>
                  ) : (
                    <>
                      <DeviceMobile /> Use Mobile Number
                    </>
                  )}
                </button>
              </div>
              <input
                id="identity"
                type={phone ? "tel" : "text"}
                autoComplete={phone ? "tel" : "email"}
                placeholder={phone ? "+91 00000 00000" : "you@email.com"}
                value={contact}
                onChange={(e) => {
                  update(e.target.value.trim());
                  fail("");
                }}
              />
            </>
          ) : (
            <>
              <button
                type="button"
                className="back"
                aria-label="Back"
                onClick={() =>
                  go(
                    otp
                      ? "phone"
                      : inbox
                        ? "login"
                        : step === "reset"
                          ? "inbox"
                          : "email",
                  )
                }
              >
                <ArrowLeft />
              </button>
              {!otp && (
                <div className="between chip">
                  {contact}
                  <button type="button" onClick={() => go("email")}>
                    Edit
                  </button>
                </div>
              )}
              <div>
                <h2>{titles[step]}</h2>
                <p>
                  {otp
                    ? "We sent a 6-digit code to " + contact + "."
                    : login
                      ? "Welcome back! Enter your password to continue."
                      : signup
                        ? "You're creating a new Creators.app account."
                        : inbox
                          ? "We've sent a password reset link to " +
                            contact +
                            "."
                          : "We'll send a reset link to the email above."}
                </p>
              </div>
              {(login || signup) && (
                <div className="password">
                  <input
                    aria-label="Password"
                    type={show ? "text" : "password"}
                    autoComplete={login ? "current-password" : "new-password"}
                    placeholder={titles[step]}
                    value={value}
                    onChange={(e) => {
                      enter(e.target.value);
                      fail("");
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => reveal(!show)}
                  >
                    {show ? <EyeSlash /> : <Eye />}
                  </button>
                </div>
              )}
              {otp && (
                <label className="digits between">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i}>{value[i]}</span>
                  ))}
                  <input
                    aria-label="Verification code"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    value={value}
                    onChange={(e) => {
                      enter(e.target.value.replace(/\D/g, "").slice(0, 6));
                      fail("");
                    }}
                  />
                </label>
              )}
            </>
          )}
          {error && (
            <small role="alert" className="error">
              {error}
            </small>
          )}
          {signup && !error && (
            <small>
              Use 8+ characters with a mix of letters, numbers & symbols.
            </small>
          )}
          {login && (
            <button
              className="forgot"
              type="button"
              onClick={() =>
                contact.toLowerCase() === "aanya@example.com"
                  ? go("inbox")
                  : fail("Password recovery email is not configured.")
              }
            >
              Forgot password?
            </button>
          )}
          {otp && (
            <small>
              Didn't get a code?{" "}
              <button
                type="button"
                disabled={timer > 0}
                onClick={() => go("otp")}
              >
                {timer
                  ? "Resend in 00:" + String(timer).padStart(2, "0")
                  : "Resend code"}
              </button>
            </small>
          )}
          <button
            className="btn"
            disabled={
              busy ||
              (start
                ? !contact
                : otp
                  ? value.length !== 6
                  : (login || signup) && !value)
            }
          >
            {phone
              ? "Send Code"
              : start
                ? "Continue with Email"
                : otp
                  ? "Verify"
                  : login
                    ? "Log In"
                    : signup
                      ? "Create Account"
                      : inbox
                        ? "Back to Log In"
                        : "Send Reset Link"}
          </button>
          {inbox && (
            <small>
              Didn't get it?{" "}
              <button type="button" onClick={() => go("reset")}>
                Resend link
              </button>
            </small>
          )}
        </form>
        {step === "email" && (
          <footer className="stack">
            <a href="/profile" className="btn light">
              <GoogleLogo color="#4285f4" weight="bold" size={20} />
              Sign in with Google (demo)
            </a>
            <a href="/profile" className="btn light">
              <AppleLogo weight="fill" size={20} />
              Sign in with Apple (demo)
            </a>
          </footer>
        )}
      </section>
    </Modal>
  );
}
