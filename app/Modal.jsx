"use client";
import { useEffect, useRef } from "react";
export default function Modal({ children, close, className = "", label }) {
  const ref = useRef();
  function dismiss() {
    const dialog = ref.current;
    if (!dialog.classList.contains("drawer")) return close();
    if (dialog.classList.contains("leaving")) return;
    dialog.classList.add("leaving");
    const exit = dialog
      .getAnimations()
      .find((a) => a.animationName === "drawerExit");
    if (!exit) return close();
    exit.finished.then(
      () => {
        if (dialog.open) close();
      },
      () => {
        if (dialog.open) close();
      },
    );
  }
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={label}
      className={className}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !e.target.matches(":hover")) dismiss();
      }}
    >
      <div className="stack">
        {typeof children === "function" ? children(dismiss) : children}
      </div>
    </dialog>
  );
}
