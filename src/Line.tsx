import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { glide } from "./Fluid";

export type Phase = "cards" | "line" | "done";

// The two lines that take turns. "unplugged" drops and hangs like a pulled cable;
// "scale" does what it says.
const Unplugged = () => (
  <motion.span
    className="hinge"
    initial={{ rotate: 0 }}
    animate={{ rotate: [0, 0, 13, 4, 9, 6] }}
    transition={{ duration: 1.1, delay: 0.3, times: [0, 0.1, 0.4, 0.62, 0.82, 1] }}
  >
    unplugged.
  </motion.span>
);
const Scale = () => (
  <motion.span
    className="hinge"
    initial={{ fontVariationSettings: '"wdth" 62' }}
    animate={{ fontVariationSettings: '"wdth" 125' }}
    transition={{ duration: 0.9, delay: 0.3, ease: glide }}
  >
    scale.
  </motion.span>
);
const says: ReactNode[] = [
  <>
    I deliver even <br className="slim" />
    when <br className="broad" />
    the internet <br className="slim" />
    is <Unplugged />
  </>,
  <>
    I build <br className="slim" />
    systems <br />
    that <Scale />
  </>,
];
const first = 2200, // how long the opening line stays up during the intro
  each = 4800; // and how long each one stays once it has settled

// One element from start to finish: during the intro it is blown up over the red card,
// then it shrinks into its real place under the headline.
export function Line({ phase }: { phase: Phase }) {
  const box = useRef<HTMLDivElement>(null),
    still = useReducedMotion(),
    seen = useInView(box);
  const [i, setI] = useState(0),
    [held, setHeld] = useState(false),
    [above, setAbove] = useState(false);
  const x = useMotionValue(0),
    y = useMotionValue(0),
    scale = useMotionValue(1);

  useLayoutEffect(() => {
    const el = box.current;
    if (still || !el) return;
    if (phase === "line") {
      const b = el.getBoundingClientRect(),
        w = innerWidth,
        h = innerHeight,
        s = Math.min((w * 0.84) / b.width, (h * 0.5) / b.height);
      scale.set(s);
      x.set(Math.max(16, w * 0.05) - b.left);
      y.set((h - b.height * s) / 2 - b.top);
      setAbove(true);
    }
    if (phase === "done") {
      const t = { duration: 0.95, ease: [0.65, 0, 0.16, 1] as const };
      const runs = [animate(x, 0, t), animate(y, 0, t), animate(scale, 1, t)];
      const id = setTimeout(() => setAbove(false), 600);
      return () => {
        clearTimeout(id);
        runs.forEach((r) => r.stop());
      };
    }
  }, [phase, still, x, y, scale]);

  // Take turns, but not while someone is pointing at it or it is off screen.
  useEffect(() => {
    if (still || phase === "cards" || held || (phase === "done" && !seen)) return;
    const id = setTimeout(
      () => setI((n) => (n + 1) % says.length),
      phase === "line" ? first : each,
    );
    // During the intro the lines change once, then wait to land.
    if (phase === "line" && i > 0) clearTimeout(id);
    return () => clearTimeout(id);
  }, [i, phase, held, seen, still]);

  if (still)
    return (
      <p className="line">
        I deliver even when the internet is unplugged, and I build systems that scale.
      </p>
    );
  return (
    <motion.div
      ref={box}
      className={`line${above ? " above" : ""}`}
      style={{ x, y, scale, originX: 0, originY: 0 }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <p className="sr">
        I deliver even when the internet is unplugged. I build systems that scale.
      </p>
      {/* Holds the space of the longest line, so nothing below moves. */}
      <p className="size" aria-hidden="true">
        I deliver even <br className="slim" />
        when <br className="broad" />
        the internet <br className="slim" />
        is unplugged.
      </p>
      <AnimatePresence>
        {phase !== "cards" && (
          <motion.p
            key={i}
            aria-hidden="true"
            initial={{ clipPath: "inset(110% -20% -10% -5%)", y: "35%" }}
            animate={{ clipPath: "inset(-20% -20% -60% -5%)", y: "0%" }}
            exit={{ clipPath: "inset(-20% -20% 110% -5%)", y: "-35%" }}
            transition={{ duration: 0.6, ease: glide }}
          >
            {says[i]}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
