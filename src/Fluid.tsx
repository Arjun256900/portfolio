import { useRef, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useSpring, useTransform } from "motion/react";

export const glide = [0.22, 1, 0.36, 1] as const;

// A sharp-edged button that floods with its opposite colour from the exact spot the
// pointer enters. The flood follows the pointer and drains out where it leaves. It runs
// on springs, so it can be interrupted or reversed at any moment.
export function Btn({
  children,
  solid,
  href,
  onClick,
  expanded,
}: {
  children: ReactNode;
  solid?: boolean;
  href?: string;
  onClick?: () => void;
  expanded?: boolean;
}) {
  const r = useSpring(0, { stiffness: 120, damping: 22 }),
    x = useSpring(0, { stiffness: 420, damping: 40 }),
    y = useSpring(0, { stiffness: 420, damping: 40 });
  // 142% reaches the far corner from any point inside the box.
  const size = useTransform(r, (v) => Math.max(0, v) * 142);
  const clipPath = useMotionTemplate`circle(${size}% at ${x}px ${y}px)`;
  const focused = useRef(false);

  const move = (px: number, py: number, fresh = false) => {
    if (fresh && r.get() < 0.03) {
      x.jump(px);
      y.jump(py);
    } else {
      x.set(px);
      y.set(py);
    }
  };
  const at = (e: PointerEvent<HTMLElement>, fresh = false) => {
    const b = e.currentTarget.getBoundingClientRect();
    move(e.clientX - b.left, e.clientY - b.top, fresh);
  };
  const on = {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      at(e, true);
      r.set(1);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => at(e),
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      at(e);
      if (!focused.current) r.set(0);
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.matches(":focus-visible")) return;
      focused.current = true;
      move(e.currentTarget.offsetWidth / 2, e.currentTarget.offsetHeight / 2, true);
      r.set(1);
    },
    onBlur: () => {
      focused.current = false;
      r.set(0);
    },
  };
  const body = (
    <>
      {children}
      <motion.span className="flood" aria-hidden="true" style={{ clipPath }}>
        {children}
      </motion.span>
    </>
  );
  const className = `btn${solid ? " solid" : ""}`;
  return href ? (
    <a
      className={className}
      href={href}
      // Links to other sites open in a new tab; links within the page don't.
      {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}
      {...on}
    >
      {body}
    </a>
  ) : (
    <button className={className} onClick={onClick} aria-expanded={expanded} {...on}>
      {body}
    </button>
  );
}
