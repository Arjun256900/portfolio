import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Btn, glide } from "./Fluid";
import { Line, type Phase } from "./Line";
import { album, pick, url } from "./media";

const lines = [
  "I like building stuff.",
  "Skill Olympics ranked",
  "me 8th in the world.",
];

// The way in to the gallery: slivers of real photos that slide open into full thumbnails.
// It opens once by itself after the intro, so nobody misses it.
function Door({ ready }: { ready: boolean }) {
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const a = setTimeout(() => setPeek(true), 1100),
      b = setTimeout(() => setPeek(false), 2700);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [ready]);
  if (!album.length) return null;
  return (
    <motion.a
      href="#photos"
      className={`door${peek ? " peek" : ""}`}
      initial={false}
      animate={{ x: ready ? "0%" : "101%" }}
      transition={{ duration: 0.8, delay: ready ? 0.65 : 0, ease: glide }}
    >
      <b>Gallery</b>
      <span aria-hidden="true">
        {album.slice(0, 3).map((m) => (
          <img key={m.id} src={url(m, "-s.webp")} alt="" />
        ))}
      </span>
    </motion.a>
  );
}

export function Hero({ phase }: { phase: Phase }) {
  const ready = phase === "done",
    ref = useRef<HTMLElement>(null),
    still = useReducedMotion(),
    photo = pick("hero");
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    still ? [1, 1] : [1, 1.18],
  );
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    still ? ["0%", "0%"] : ["0%", "-30%"],
  );
  const settle = (delay: number) => ({
    initial: false,
    animate: { y: ready ? 0 : 36, opacity: ready ? 1 : 0 },
    transition: { duration: 0.8, delay, ease: glide },
  });
  return (
    <section ref={ref} id="top" className="hero">
      <div className="wrap copy">
        <h1>
          {lines.map((l, i) => (
            <span key={l}>
              <motion.span
                initial={false}
                animate={{ y: ready ? "0%" : "115%" }}
                transition={{ duration: 0.9, delay: 0.6 + i * 0.08, ease: glide }}
              >
                {l}{" "}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p {...settle(0.8)}>
          I'm Arjun, a Software developer. At WorldSkills Shanghai, we built
          without any internet access.
        </motion.p>
        <Line phase={phase} />
        <motion.div className="row" {...settle(0.85)}>
          <Btn solid href="#contact">
            Hire me
          </Btn>
          <Btn href="#work">See my work</Btn>
        </motion.div>
      </div>
      {photo && (
        <motion.div
          className="pic"
          initial={false}
          animate={{
            clipPath: ready ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)",
          }}
          transition={{ duration: 1.05, delay: 0.1, ease: [0.7, 0, 0.2, 1] }}
        >
          <motion.img
            style={{ scale }}
            src={url(photo, ".webp")}
            width={photo.w}
            height={photo.h}
            alt="Arjun in a headset, coding at a WorldSkills Shanghai workstation with the Indian flag beside the monitor"
          />
          <Door ready={ready} />
        </motion.div>
      )}
      <motion.div className="name" aria-hidden="true" style={{ x }}>
        <motion.span
          initial={false}
          animate={{
            y: ready ? "0%" : "115%",
            fontVariationSettings: ready ? '"wdth" 125' : '"wdth" 62',
          }}
          transition={{ duration: 1.35, delay: 0.15, ease: glide }}
        >
          ARJUN S V
        </motion.span>
      </motion.div>
    </section>
  );
}
