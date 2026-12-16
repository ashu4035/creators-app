import { useLayoutEffect, useRef, useState, useId } from "react";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { Check } from "@phosphor-icons/react/dist/csr/Check";

export function Popover({ anchor, close, children, className, ...props }) {
  const panel = useRef(null);
  useLayoutEffect(() => {
    const node = panel.current;
    function position() {
      const box = anchor.getBoundingClientRect();
      const left =
        className === "copyBox" ? box.right - node.offsetWidth : box.left;
      const below = box.bottom + 6;
      const top =
        below + node.offsetHeight > innerHeight - 8 &&
        box.top > innerHeight - box.bottom
          ? box.top - node.offsetHeight - 6
          : below;
      node.style.left =
        Math.max(8, Math.min(left, innerWidth - node.offsetWidth - 8)) + "px";
      node.style.top =
        Math.max(8, Math.min(top, innerHeight - node.offsetHeight - 8)) + "px";
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(node);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [anchor]);
  useLayoutEffect(() => {
    const node = panel.current;
    function outside(e) {
      if (!node.contains(e.target) && !anchor.contains(e.target)) close();
    }
    function escape(e) {
      if (e.key === "Escape") {
        close();
        anchor.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [anchor, close]);
  return (
    <div ref={panel} className={"hoursPopover " + className} {...props}>
      {children}
    </div>
  );
}

export const time = (t) =>
  (Math.floor(t) % 12 || 12) +
  (t % 1 ? ":30" : ":00") +
  (t >= 12 && t < 24 ? " PM" : " AM");

export function TimePicker({ end = false, value, onChange, slots, index }) {
  const [open, toggle] = useState(false);
  const trigger = useRef(null),
    list = useRef(null),
    id = useId();
  const label = end ? "End time" : "Start time";
  const choices = Array.from({ length: 48 }, (_, i) => (i + Number(end)) / 2);
  useLayoutEffect(() => {
    if (!open) return;
    const menu = list.current;
    const selected = menu.querySelector("[aria-selected=true]");
    const active = selected.disabled
      ? menu.querySelector(":enabled")
      : selected;
    active?.focus({ preventScroll: true });
    menu.scrollTop = selected.offsetTop - 66;
  }, [open]);
  function move(e) {
    const items = Array.from(list.current.querySelectorAll("button:enabled"));
    const i = items.indexOf(e.target);
    const next = {
      ArrowDown: Math.min(items.length - 1, i + 1),
      ArrowUp: Math.max(0, i - 1),
      Home: 0,
      End: items.length - 1,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      items[next]?.focus();
    }
  }
  return (
    <>
      <button
        ref={trigger}
        className="timeTrigger between"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => toggle(!open)}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            toggle(true);
          }
        }}
      >
        {time(value)}
        <CaretDown size={11} />
      </button>
      {open && (
        <Popover
          className="timeMenu"
          anchor={trigger.current}
          close={() => toggle(false)}
        >
          <div
            role="listbox"
            aria-label={label}
            ref={list}
            id={id}
            onKeyDown={move}
          >
            {choices.map((t) => {
              const used = slots.some(
                ([a, b], j) => j !== index && a <= t && t <= b,
              );
              return (
                <button
                  key={t}
                  role="option"
                  tabIndex={-1}
                  className="between"
                  disabled={used}
                  aria-selected={value === t}
                  onClick={() => {
                    onChange(t);
                    toggle(false);
                    trigger.current.focus({ preventScroll: true });
                  }}
                >
                  {time(t)}
                  {used ? (
                    <small>In use</small>
                  ) : value === t ? (
                    <Check size={12} />
                  ) : null}
                </button>
              );
            })}
          </div>
          <p>Times already in your hours are greyed out.</p>
        </Popover>
      )}
    </>
  );
}
