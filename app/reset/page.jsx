"use client";
import { useEffect, useState } from "react";
import { api } from "../client";
import "../auth.css";

export default function Reset() {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, fail] = useState("");
  useEffect(() => {
    const token = location.hash.slice(1);
    if (token) {
      setKey(token);
      history.replaceState(null, "", location.pathname);
    }
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (password !== fields.get("confirm"))
      return fail("Passwords do not match.");
    setBusy(true);
    fail("");
    try {
      await api("resetPassword", { password, resetKey: key });
      setDone(true);
      setKey("");
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <section className="card">
        <form className="stack" onSubmit={submit}>
          <h1>{done ? "Password updated" : "Reset your password"}</h1>
          {done ? (
            <p>Sign in with your new password.</p>
          ) : key ? (
            <>
              <p>
                Use 8–256 characters, including a letter, number and symbol.
              </p>
              <label className="stack">
                New password
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={256}
                />
              </label>
              <label className="stack">
                Confirm password
                <input
                  type="password"
                  name="confirm"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={256}
                />
              </label>
              {error && (
                <small role="alert" className="error">
                  {error}
                </small>
              )}
              <button className="btn" disabled={busy}>
                {busy ? "Saving…" : "Save new password"}
              </button>
            </>
          ) : (
            <p>Open the link in your reset email or request a new one.</p>
          )}
          <a href="/?signin=1" className="btn light">
            Back to Log In
          </a>
        </form>
      </section>
    </main>
  );
}
