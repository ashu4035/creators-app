"use client";
import { Image as ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { useRef, useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import Modal from "../Modal";
import Preview from "./Preview";
import { api } from "../client";
import "../auth.css";
import "./profile.css";
function Crop({ source, close, save }) {
  const [crop, move] = useState({ x: 0, y: 0 }),
    [zoom, scale] = useState(1.5),
    [area, select] = useState(),
    [error, fail] = useState(false);
  const frame = useRef(null);
  const [diameter, resize] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.round((entry.contentRect.width * 280) / 376)),
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  async function finish() {
    try {
      const img = new Image();
      img.src = source;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      canvas
        .getContext("2d")
        .drawImage(
          img,
          area.x,
          area.y,
          area.width,
          area.height,
          0,
          0,
          320,
          320,
        );
      save(canvas.toDataURL("image/png"));
      close();
    } catch {
      fail(true);
    }
  }
  return (
    <Modal className="crop" label="Crop your photo" close={close}>
      <h2>Crop your photo</h2>
      <p>For best results, use a PNG or JPG image at least 300 × 300px.</p>
      <div className="canvas" ref={frame}>
        {diameter > 0 && (
          <Cropper
            objectFit="cover"
            cropSize={{ width: diameter, height: diameter }}
            image={source}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={move}
            onZoomChange={scale}
            onCropComplete={(_, pixels) => select(pixels)}
            onMediaError={() => fail(true)}
          />
        )}
      </div>
      <div className="zoomRow">
        <ImageIcon size={16} />
        <input
          aria-label="Zoom"
          type="range"
          min="1"
          max="3"
          step=".01"
          value={zoom}
          onChange={(e) => scale(+e.target.value)}
        />
        <ImageIcon size={20} />
      </div>
      {error && (
        <small className="error">
          Upload failed. Please try another photo.
        </small>
      )}
      <div className="between">
        <button onClick={close}>Cancel</button>
        <button className="btn" disabled={!area} onClick={finish}>
          Save Photo
        </button>
      </div>
    </Modal>
  );
}
export default function Profile() {
  const [account, setAccount] = useState();
  useEffect(() => {
    api("me")
      .then((a) => {
        if (a?.profile) {
          save(a.profile.photo);
          edit(a.profile.user);
          preview(a.profile.name);
        }
        setAccount(a);
      })
      .catch(() => fail("Unable to load account. Refresh to retry."));
  }, []);
  const [photo, save] = useState(""),
    [source, load] = useState(""),
    [error, fail] = useState(""),
    [user, edit] = useState(""),
    [taken, warn] = useState(false),
    [name, preview] = useState("");
  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    if (
      file.size >= 5242880 ||
      !["image/jpeg", "image/png"].includes(file.type)
    )
      return fail("Please use a PNG or JPG under 5MB.");
    fail("");
    load(URL.createObjectURL(file));
  }
  function submit(e) {
    e.preventDefault();
    if (!photo) return fail("A profile photo is required");
    if (["admin", "creators", "taken"].includes(user)) return warn(true);
    const data = new FormData(e.target);
    preview(data.get("first") + " " + data.get("last"));
  }
  if (account === undefined)
    return <main className="auth">{error || "Loading profile…"}</main>;
  if (name)
    return (
      <Preview {...{ name, user, photo, account }} back={() => preview("")} />
    );
  return (
    <main className="auth">
      <section className="card profile">
        <form className="stack" onSubmit={submit}>
          <h1>Complete your profile</h1>
          <p>This is how fans will see you.</p>
          <label className="upload">
            <input
              type="file"
              aria-label="Upload photo"
              accept="image/png,image/jpeg"
              onChange={upload}
            />
            {photo ? (
              <>
                <img src={photo} alt="Profile" />
                Replace Photo
              </>
            ) : (
              <span>+</span>
            )}
          </label>
          {error && (
            <small role="alert" className="error">
              {error}
            </small>
          )}
          <div className="row">
            <label>
              First Name
              <input
                name="first"
                defaultValue={account?.profile?.name.split(" ")[0]}
                placeholder="First name"
                required
                pattern=".*\S.*"
              />
            </label>
            <label>
              Last Name
              <input
                name="last"
                defaultValue={account?.profile?.name
                  .split(" ")
                  .slice(1)
                  .join(" ")}
                placeholder="Last name"
                required
                pattern=".*\S.*"
              />
            </label>
          </div>
          <label>
            Username
            <input
              required
              pattern="[a-z0-9._]+"
              placeholder="Choose a username"
              value={user}
              onChange={(e) => {
                edit(e.target.value.toLowerCase());
                warn(false);
              }}
            />
          </label>
          {taken && (
            <small className="error">
              This username is already taken. Try:{" "}
              {["aanya.kapoor", "aanya_k", "itsaanya"].map((x) => (
                <button
                  type="button"
                  key={x}
                  onClick={() => {
                    edit(x);
                    warn(false);
                  }}
                >
                  {x}{" "}
                </button>
              ))}
            </small>
          )}
          <small>creators.app/{user || "username"}</small>
          <button className="btn" disabled={!user}>
            Continue
          </button>
        </form>
      </section>
      {source && (
        <Crop
          source={source}
          save={save}
          close={() => {
            URL.revokeObjectURL(source);
            load("");
          }}
        />
      )}
    </main>
  );
}
