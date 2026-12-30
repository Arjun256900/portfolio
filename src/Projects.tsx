import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Btn } from "./Fluid";
import { Rise } from "./Sections";
import { shots, url, type Media } from "./media";

const arc: number[] = [];
for (let y = 0, v = 16; y >= 0; ) {
  if (!arc.length) y += v;
  arc.push(y);
  v -= 0.8;
  y += v;
}
arc.push(0);
const peak = Math.max(...arc);

function Jump() {
  const [n, setN] = useState(0),
    box = useRef<HTMLButtonElement>(null),
    flying = useRef(false);
  const x = (i: number) => 40 + (i / (arc.length - 1)) * 320,
    y = (h: number) => 210 - (h / peak) * 150;
  return (
    <button
      ref={box}
      className="demo jump"
      onClick={() => setN(n + 1)}
      onPointerEnter={(e) => {
        // Pointing at it is enough, unless a jump is already in the air.
        if (e.pointerType === "mouse" && !flying.current) setN(n + 1);
      }}
      aria-label="Replay the jump"
    >
      <svg viewBox="0 0 400 260">
        {arc.map(
          (h, i) =>
            i % 2 === 0 && (
              <circle key={i} cx={x(i)} cy={y(h)} r="3" fill="#ffb3a5" />
            ),
        )}
        <path d="M168 224 184 176 206 160 228 184 240 224z" fill="#140d0b" />
        <rect x="-400" y="222" width="1200" height="400" fill="#140d0b" />
        <motion.g
          key={n}
          onAnimationStart={() => {
            flying.current = true;
          }}
          onAnimationComplete={() => {
            flying.current = false;
          }}
          initial={{ x: x(0), y: y(0) }}
          animate={{ x: arc.map((_, i) => x(i)), y: arc.map(y) }}
          transition={{
            duration: ((arc.length * 16) / 1000) * 1.6,
            ease: "linear",
          }}
        >
          <rect x="-28" y="4" width="56" height="8" rx="4" fill="#fff" />
          <circle cy="-32" r="9" fill="#fff" />
          <path
            d="M-10 4 0-20 12 4"
            stroke="#fff"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </motion.g>
      </svg>
      <span>Tap to jump</span>
    </button>
  );
}

const deck = [
  "Swipe deck",
  "Card flip",
  "Shimmer loading",
  "Progress ring",
  "Hero gallery",
  "Pull to refresh",
];
const fly = {
  gone: (dir: number) => ({
    x: dir * 420,
    opacity: 0,
    transition: { duration: 0.25 },
  }),
};
function Card({
  label,
  top,
  fan,
  away,
}: {
  label: string;
  top: boolean;
  fan: boolean;
  away: (dir: number) => void;
}) {
  const x = useMotionValue(0),
    rotate = useTransform(x, [-200, 200], [-16, 16]);
  return (
    <motion.div
      className="card"
      style={{ x, rotate }}
      drag={top ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={(_, i) => Math.abs(i.offset.x) > 90 && away(Math.sign(i.offset.x))}
      initial={{ scale: 0.9, y: 26 }}
      animate={{
        scale: top ? 1 : 0.94,
        y: top ? 0 : fan ? 6 : 16,
        x: fan ? (top ? -22 : 64) : 0,
      }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      variants={fly}
      exit="gone"
    >
      {label}
    </motion.div>
  );
}
function Deck() {
  const [i, setI] = useState(0),
    [dir, setDir] = useState(1),
    [fan, setFan] = useState(false);
  const next = (d = 1) => {
    setDir(d);
    setI((v) => v + 1);
  };
  return (
    <div
      className="demo deck"
      onPointerEnter={(e) => e.pointerType === "mouse" && setFan(true)}
      onPointerLeave={() => setFan(false)}
    >
      <div>
        <AnimatePresence custom={dir}>
          {[i + 1, i].map((k) => (
            <Card
              key={k}
              label={deck[k % deck.length]}
              top={k === i}
              fan={fan}
              away={next}
            />
          ))}
        </AnimatePresence>
      </div>
      <Btn onClick={() => next()}>Next card</Btn>
    </div>
  );
}

function Search() {
  const ref = useRef<HTMLDivElement>(null),
    seen = useInView(ref, { amount: 0.5 }),
    still = useReducedMotion(),
    q = ["kitchen", "lucid", "icy"];
  const [t, setT] = useState(7);
  useEffect(() => {
    if (!seen || still) return;
    const id = setInterval(() => setT((v) => v + 1), 170);
    return () => clearInterval(id);
  }, [seen, still]);
  const word = q[Math.floor(t / 22) % 3],
    k = t % 22,
    done = k >= word.length;
  return (
    <div className="demo search" ref={ref} aria-hidden="true">
      <p className="field">
        {word.slice(0, k)}
        <i />
      </p>
      <div className="grid">
        {Array.from({ length: 96 }, (_, i) => (
          <i
            key={i}
            className={
              done && (i * 37 + word.length * 11) % 13 === 0 ? "hit" : ""
            }
          />
        ))}
      </div>
      <p>About 240 ms per search</p>
    </div>
  );
}

const chat = [
  ["them", "Your account is blocked. Pay now to unlock."],
  ["me", "Oh no! Which UPI ID should I send it to?"],
  ["them", "Send to refund@examplebank"],
];
const Chat = () => (
  <div className="demo chat">
    {chat.map(([who, t], i) => (
      <motion.p
        key={t}
        className={who}
        initial={{ y: 24, scale: 0.92 }}
        whileInView={{ y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{
          delay: i * 0.35,
          type: "spring",
          stiffness: 220,
          damping: 18,
        }}
      >
        {t}
      </motion.p>
    ))}
    <p className="found">Captured UPI ID: refund@examplebank</p>
  </div>
);

const items = [
  {
    t: "Go Surfing",
    d: "A Flutter game with its own physics loop, collision checks, sound, and rankings saved in SQLite. This jump runs on the numbers from the game code.",
    a: "Game code",
    h: "taipei_go_surfing",
    D: Jump,
  },
  {
    t: "Animation demos",
    d: "A set of screens I wrote before Shanghai to get fast at motion. This is a web version of the swipe deck. Drag the card.",
    a: "Flutter code",
    h: "ws2026_animations",
    D: Deck,
  },
  {
    t: "Product search API",
    d: "Full-text search in Go across one million generated products, using Bleve and Chi.",
    a: "Code and benchmark",
    h: "go-product-search-api",
    D: Search,
  },
  {
    t: "Vista Honeypot",
    d: "An AI agent that plays the victim, keeps scammers talking, and collects their phone numbers, UPI IDs and links. Made for the HCL-GUVI AI Impact Buildathon. Example conversation.",
    a: "Agent code",
    h: "vista_honeypot",
    D: Chat,
  },
];

// The phones ride a wave under the pointer: the nearest one rises, its neighbours follow.
function Phone({ m, i, at }: { m: Media; i: number; at: MotionValue<number> }) {
  const y = useSpring(
    useTransform(at, (v) => (v < 0 ? 0 : -30 * Math.exp(-(((v - i - 0.5) / 0.8) ** 2)))),
    { stiffness: 170, damping: 20 },
  );
  return (
    <motion.div style={{ y }}>
      <motion.img
        initial={{ y: 60 + i * 50 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: "spring", stiffness: 70, damping: 16 }}
        src={url(m, "-s.webp")}
        width={m.w}
        height={m.h}
        loading="lazy"
        alt={`Syncorb app, screen ${i + 1}`}
      />
    </motion.div>
  );
}
function Strip() {
  const at = useMotionValue(-1),
    still = useReducedMotion();
  return (
    <div
      className="strip"
      onPointerMove={(e) => {
        if (still || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        at.set(Math.max(0, ((e.clientX - b.left) / b.width) * shots.length));
      }}
      onPointerLeave={() => at.set(-1)}
    >
      {shots.map((m, i) => (
        <Phone key={m.id} m={m} i={i} at={at} />
      ))}
    </div>
  );
}

export const Projects = () => (
  <section id="work" className="work">
    <div className="wrap">
      <h2>Things I've built</h2>
      {shots.length > 0 && (
        <div className="syncorb">
          <div>
            <h3>Syncorb expense tracker</h3>
            <p>
              An expense tracking app with more than 20 screens, built from
              Figma designs with one other developer during my internship.
            </p>
            <p>
              I developed the home, spending, history, debt, bill summary,
              occasion planner and voice input screens.
            </p>
          </div>
          <Strip />
        </div>
      )}
      <div className="tiles">
        {items.map(({ t, d, a, h, D }) => (
          <Rise key={t} className="tile">
            <D />
            <h3>{t}</h3>
            <p>{d}</p>
            <a href={`https://github.com/Arjun256900/${h}`} target="_blank" rel="noopener">
              <span className="ink">{a}</span>
            </a>
          </Rise>
        ))}
      </div>
    </div>
  </section>
);
