"use client";
import { useEffect, useRef } from "react";
export default function Modal({ children, close, className = "", label }) {
  const ref = useRef();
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
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !e.target.matches(":hover")) close();
      }}
    >
      <div className="stack">{children}</div>
    </dialog>
  );
}
