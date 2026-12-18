"use client";
import { useEffect, useState } from "react";
import { api } from "../client";
import "./book.css";
export default function Book() {
  const [data, set] = useState(),
    [error, fail] = useState(""),
    [type, choose] = useState(0),
    [busy, wait] = useState(false);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(location.search),
      user = params.get("user"),
      id = params.get("id");
    async function load() {
      try {
        const result = await api(id ? "status" : "public", {
          user,
          request: { id },
        });
        if (active) {
          set({ ...result, user, id });
          fail("");
        }
      } catch (e) {
        if (active) fail(e.message);
      }
    }
    load();
    const timer = id ? setInterval(load, 30000) : null;
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);
  async function submit(e) {
    e.preventDefault();
    wait(true);
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const { id } = await api("request", {
        user: data.user,
        request: { ...fields, type, start: Number(fields.start) },
      });
      location.assign("/book?user=" + data.user + "&id=" + id);
    } catch (e) {
      fail(e.message);
      wait(false);
    }
  }
  return (
    <main className="guestPage">
      <section className="stack panel">
        <b>Creators.app</b>
        {error && <p role="alert">{error}</p>}
        {!data && !error && "Loading…"}
        {data?.id ? (
          <>
            <h1>Request {data.status}</h1>
            <p>{new Date(data.start).toLocaleString()}</p>
            <p>Bookmark this private page to check the creator’s response.</p>
            {data.response && (
              <p>
                {data.response.reason} {data.response.message}
              </p>
            )}
            {data.response?.link && (
              <a href={"/book?user=" + data.user}>Choose another time</a>
            )}
            {data.room ? (
              <a className="btn" href={"https://meet.jit.si/" + data.room}>
                Join call on Jitsi
              </a>
            ) : (
              data.status === "accepted" && (
                <p>
                  {Date.now() > data.end
                    ? "Call ended"
                    : "The join link opens 10 minutes before the call."}
                </p>
              )
            )}
          </>
        ) : (
          data?.profile && (
            <>
              <img src={data.profile.photo} width="72" height="72" alt="" />
              <h1>Book a call with {data.profile.name}</h1>
              <form className="stack" onSubmit={submit}>
                <label>
                  Call type
                  <select
                    value={type}
                    onChange={(e) => choose(Number(e.target.value))}
                  >
                    <option value="0">Video · 30 min · ₹{data.rates[0]}</option>
                    <option value="1">Voice · 15 min · ₹{data.rates[1]}</option>
                  </select>
                </label>
                <label>
                  Available times · {data.zone}
                  <select name="start" required defaultValue="">
                    <option value="">
                      {data.times.length
                        ? "Choose a time"
                        : "No times available"}
                    </option>
                    {data.times.map((t) => (
                      <option key={t} value={t}>
                        {new Date(t).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: data.zone.split(" ")[0],
                        })}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Your name
                  <input name="name" required maxLength={60} />
                </label>
                <label>
                  Email
                  <input type="email" name="email" required />
                </label>
                <label>
                  Message (optional)
                  <textarea name="message" maxLength={300} />
                </label>
                <small>
                  The creator approves each request. No payment is collected
                  here.
                </small>
                <button className="btn" disabled={busy || !data.times.length}>
                  {busy ? "Sending…" : "Request call"}
                </button>
              </form>
            </>
          )
        )}
      </section>
    </main>
  );
}
