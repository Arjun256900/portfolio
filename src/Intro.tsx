import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { glide } from "./Fluid";
import type { Phase } from "./Line";

// The opening: three results, each wiping over the last and stretching from condensed to
// wide. On the last, red card the hero's own line takes over (see Line.tsx), changes once
// and shrinks into place while the hero assembles around it. About 9.4 s here and 1.6 s
// in the hero, 11 s in all. A click, key or scroll skips it.
const cards = [
  { word: "1st", sub: "in India", tone: "ink", from: "inset(0% 0% 0% 0%)" },
  {
    word: "Silver",
    sub: "in Taipei",
    tone: "paper",
    from: "inset(100% 0% 0% 0%)",
  },
  {
    word: "8th",
    sub: "in the world",
    tone: "red",
    from: "inset(0% 0% 0% 100%)",
  },
];
// All in milliseconds from the start.
const cuts = [1700, 3400];
const lineAt = 5100;
const end = 9350;

export const shouldPlay = () => {
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  return (
    !location.hash &&
    nav?.type !== "back_forward" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

export function Intro({
  phase,
  line,
  done,
}: {
  phase: Phase;
  line: () => void;
  done: () => void;
}) {
  const playing = phase !== "done";
  const [step, setStep] = useState(-1);
  const finish = useRef(done);
  finish.current = done;

  useEffect(() => {
    if (!playing) return;
    const timers: number[] = [];
    let off = false;
    const skip = () => finish.current();
    const scrolled = () => scrollY > 40 && skip();
    // Start once the typeface is in, but never hold the page for it.
    Promise.race([
      document.fonts.load('850 80px "Archivo Variable"'),
      new Promise((r) => setTimeout(r, 700)),
    ])
      .catch(() => {})
      .then(() => {
        if (off) return;
        setStep(0);
        cuts.forEach((t, i) =>
          timers.push(window.setTimeout(() => setStep(i + 1), t)),
        );
        timers.push(
          window.setTimeout(line, lineAt),
          window.setTimeout(skip, end),
        );
      });
    const wake = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    wake.forEach((n) => addEventListener(n, skip, { passive: true }));
    addEventListener("scroll", scrolled, { passive: true });
    return () => {
      off = true;
      timers.forEach(clearTimeout);
      wake.forEach((n) => removeEventListener(n, skip));
      removeEventListener("scroll", scrolled);
    };
  }, [playing, line]);

  return (
    <AnimatePresence>
      {playing && (
        <motion.div
          className="intro"
          aria-hidden="true"
          exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.12 } }}
        >
          {cards.map(
            (c, i) =>
              i <= step && (
                <motion.div
                  key={c.word}
                  className={`icard ${c.tone}`}
                  initial={{ clipPath: c.from }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
                >
                  <motion.div
                    animate={{ y: phase === "cards" ? "0vh" : "-85vh" }}
                    transition={{ duration: 0.55, ease: [0.6, 0, 0.3, 1] }}
                  >
                    <motion.b
                      style={{ "--n": c.word.length } as CSSProperties}
                      initial={{ fontVariationSettings: '"wdth" 62' }}
                      animate={{ fontVariationSettings: '"wdth" 125' }}
                      transition={{
                        duration: 1.15,
                        delay: i ? 0.18 : 0,
                        ease: glide,
                      }}
                    >
                      {c.word}
                    </motion.b>
                    <span className="mask">
                      <motion.span
                        initial={{ y: "110%" }}
                        animate={{ y: 0 }}
                        transition={{
                          duration: 0.7,
                          delay: i ? 0.36 : 0.2,
                          ease: glide,
                        }}
                      >
                        {c.sub}
                      </motion.span>
                    </span>
                  </motion.div>
                </motion.div>
              ),
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
