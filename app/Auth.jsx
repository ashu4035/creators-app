"use client";
import { useEffect, useState } from "react";
import { DeviceMobile } from "@phosphor-icons/react/dist/csr/DeviceMobile";
import { Envelope } from "@phosphor-icons/react/dist/csr/Envelope";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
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
        if (step === "reset") {
          await api("forgot", { email });
          return go("inbox");
        }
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
                          ? "login"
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
                          ? contact.toLowerCase() === "aanya@example.com"
                            ? "Demo preview only. No email was sent."
                            : "Look for a password reset link at " +
                              contact +
                              ". It expires in 15 minutes."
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
              disabled={busy}
              onClick={() =>
                go(
                  contact.toLowerCase() === "aanya@example.com"
                    ? "inbox"
                    : "reset",
                )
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
            {busy && step === "reset"
              ? "Sending…"
              : phone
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
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 18 18"
              >
                <path
                  fill="#4285F4"
                  d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.614Z"
                />
                <path
                  fill="#34A853"
                  d="M9 18c2.43 0 4.467-.806 5.956-2.181l-2.909-2.258c-.806.54-1.836.859-3.047.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18Z"
                />
                <path
                  fill="#FBBC05"
                  d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
                />
                <path
                  fill="#EA4335"
                  d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.581C13.463.892 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
                />
              </svg>
              Sign in with Google (demo)
            </a>
            <a href="/profile" className="btn light">
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="#000"
              >
                <path
                  d="M17.05 12.536c-.028-3.033 2.48-4.51 2.596-4.58-1.42-2.073-3.623-2.356-4.396-2.378-1.85-.195-3.644 1.107-4.586 1.107-.96 0-2.41-1.088-3.972-1.056-2.01.031-3.89 1.195-4.921 3.003-2.128 3.686-.541 9.103 1.498 12.082 1.02 1.46 2.21 3.09 3.77 3.033 1.526-.063 2.096-.974 3.938-.974 1.827 0 2.363.974 3.956.937 1.64-.026 2.673-1.466 3.658-2.94 1.178-1.674 1.65-3.326 1.669-3.41-.038-.013-3.181-1.213-3.21-4.824ZM14.04 3.616C14.86 2.588 15.422 1.19 15.266 0c-1.188.052-2.676.822-3.531 1.827-.757.885-1.435 2.336-1.26 3.51 1.336.097 2.708-.661 3.565-1.721Z"
                  transform="translate(1.5 0)"
                />
              </svg>
              Sign in with Apple (demo)
            </a>
          </footer>
        )}
      </section>
    </Modal>
  );
}
