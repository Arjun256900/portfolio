import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Captions, draw, StillMap, SystemMap, type Frame } from "./Tease";
import { drawPrelude, measurePieces, Prelude, type Piece } from "./Prelude";
import profile from "./profile.webp";

// Length of each part, in screens of scrolling.
const PRE = 2.6,
  TEASE = 6,
  TEAR = 3.6;

// A closed phone that comes apart, as you scroll, into the five
// layers of the Instagram clone. Every label is taken from the two public repos.
const layers: { name: string; text: string; face: ReactNode }[] = [
  {
    name: "Flutter app",
    text: "Feed, reels, stories.",
    face: <img src={profile} alt="" />,
  },
  {
    name: "App state",
    text: "Organized data providers, so screens only rebuild when their data changes.",
    face: (
      <div className="face">
        <b>signupProvider</b>
        <i>email</i>
        <i>username</i>
        <i>password</i>
        <b>profileProvider</b>
        <i>name</i>
        <i>bio</i>
        <i>isPrivate</i>
      </div>
    ),
  },
  {
    name: "API gateway",
    text: "Single point of contact for the app. Separates routes as public and private, and forwards requests to the right service.",
    face: (
      <div className="face">
        <b>/api/auth</b>
        <i>open to all</i>
        <i>auth-service :5000</i>
        <b>/api/profile</b>
        <i>token required</i>
        <i>profile-service :6000</i>
      </div>
    ),
  },
  {
    name: "Services and events",
    text: "Auth and profile services communicate asynchronously. Profile picks it up events and saves to MongoDB. If the event fails, saga rollbacks the transaction.",
    face: (
      <div className="face">
        <b>auth-service</b>
        <em>user.created</em>
        <b>RabbitMQ</b>
        <em>user.created</em>
        <b>profile-service</b>
        <i>MongoDB</i>
      </div>
    ),
  },
  {
    name: "Kubernetes",
    text: "Two copies of each service, with health checks, resource limits and an Nginx ingress in front.",
    face: (
      <div className="face pods">
        {[
          "gateway",
          "gateway",
          "auth",
          "auth",
          "profile",
          "profile",
          "rabbitmq",
        ].map((p, i) => (
          <span key={i}>{p}</span>
        ))}
      </div>
    ),
  },
];

function Layer({
  i,
  open,
  active,
  children,
}: {
  i: number;
  open: MotionValue<number>;
  active: number;
  children: ReactNode;
}) {
  const z = useTransform(open, (v) => (2 - i) * (9 + v * 118));
  return (
    <motion.div
      className={`slab${active === i ? " on" : ""}${active >= 0 && active !== i ? " off" : ""}`}
      style={{ z }}
    >
      {children}
    </motion.div>
  );
}

export function Teardown() {
  const ref = useRef<HTMLElement>(null),
    pin = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null),
    frame = useRef<Frame>(null),
    words = useRef<HTMLDivElement>(null),
    pieces = useRef<Piece[]>([]);
  const still = useReducedMotion();
  const all = PRE + TEASE + TEAR;
  const lead = still ? 0 : PRE / all,
    cut = still ? 0 : (PRE + TEASE) / all;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const p = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.0002,
  });
  // Scroll drives three parts in turn: the opening sentence, the tease, the teardown.
  const pre = useTransform(() => (lead ? Math.min(1, p.get() / lead) : 1));
  const tease = useTransform(() =>
    cut ? Math.min(1, Math.max(0, (p.get() - lead) / (cut - lead))) : 1,
  );
  const tear = useTransform(() => Math.max(0, (p.get() - cut) / (1 - cut)));
  const open = useTransform(tear, [0.02, 0.2], [0, 1]);
  const [active, setActive] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (raw) => {
    const v = (raw - cut) / (1 - cut);
    setActive(v < 0.1 ? -1 : Math.min(4, Math.floor((v - 0.1) / 0.18)));
  });

  // Scroll to a point in the teardown: 0 is the closed phone, 1 the last layer.
  const goTo = (v: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (cut + v * (1 - cut)) * (el.offsetHeight - innerHeight) });
  };

  // The phone is part of the tease's world, so its place comes from the same camera.
  const x = useMotionValue(0),
    y = useMotionValue(0),
    zoom = useMotionValue(1),
    home = useMotionValue(cut ? 0 : 1);
  const paint = useCallback(() => {
    if (!cut || !svg.current || !frame.current) return;
    const v = tease.get(),
      pose = draw(svg.current, v, frame.current);
    svg.current.style.visibility = v >= 1 ? "hidden" : "visible";
    x.set(pose.x);
    y.set(pose.y);
    const f = frame.current,
      grown = words.current
        ? drawPrelude(words.current, pieces.current, pre.get(), f.w, f.h, f.sx + pose.x, f.sy + pose.y)
        : 1;
    zoom.set(Math.max(0.001, pose.scale * grown));
    home.set(pose.home);
  }, [cut, pre, tease, x, y, zoom, home]);
  useMotionValueEvent(p, "change", paint);
  useEffect(() => {
    const box = pin.current!,
      st = stage.current!;
    const measure = () => {
      const a = box.getBoundingClientRect(),
        b = st.getBoundingClientRect(),
        phone = st.firstElementChild as HTMLElement,
        // Browsers disagree on whether the stage counts as the offset parent.
        own = phone.offsetParent === st,
        left = phone.offsetLeft - (own ? 0 : st.offsetLeft),
        top = phone.offsetTop - (own ? 0 : st.offsetTop);
      frame.current = {
        w: a.width,
        h: a.height,
        sx: b.left - a.left + left + phone.offsetWidth / 2,
        sy: b.top - a.top + top + phone.offsetHeight / 2,
        sw: phone.offsetWidth,
      };
      if (words.current) pieces.current = measurePieces(words.current);
      paint();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    watch.observe(st);
    // The typeface changes where every letter sits.
    document.fonts.ready.then(measure);
    return () => watch.disconnect();
  }, [paint]);

  const px = useMotionValue(0),
    py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 80, damping: 16 }),
    my = useSpring(py, { stiffness: 80, damping: 16 });
  const rotateX = useTransform(
    () => home.get() * (14 + open.get() * 44) - my.get() * 10,
  );
  const rotateZ = useTransform(() => home.get() * (-9 - open.get() * 31));
  const rotateY = useTransform(
    () => (1 - open.get()) * (mx.get() * 22 - 16 * home.get()),
  );
  const scale = useTransform(() => zoom.get() * (1 - open.get() * 0.26));
  const copyIn = useTransform(home, [0.55, 1], [0, 1]);
  const copyX = useTransform(home, [0.55, 1], [-48, 0]);
  const copyHit = useTransform(home, (v) => (v > 0.9 ? "auto" : "none"));

  return (
    <>
      {still && <StillMap />}
      <section
        ref={ref}
        id="clone"
        className="tear"
        style={{ height: `${((still ? 0 : PRE + TEASE) + TEAR + 1) * 100}vh` }}
        onPointerMove={(e) => {
          if (still || e.pointerType !== "mouse") return;
          px.set(e.clientX / innerWidth - 0.5);
          py.set(e.clientY / innerHeight - 0.5);
        }}
      >
        <div className="pin" ref={pin}>
          {!still && <Prelude box={words} />}
          {!still && <SystemMap svg={svg} />}
          <div className="wrap tgrid">
            <motion.div
              className="tcopy"
              style={{ opacity: copyIn, x: copyX, pointerEvents: copyHit }}
              onFocus={() => home.get() < 0.9 && goTo(0.03)}
            >
              <div className="steps">
                <h2>Inside my Instagram clone</h2>
                <ol>
                  {layers.map((l, i) => (
                    <li key={l.name} className={active === i ? "on" : ""}>
                      <h3>
                        <button onClick={() => goTo(0.1 + (i + 0.5) * 0.18)}>
                          {l.name}
                        </button>
                      </h3>
                      <div>
                        <p>{l.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="links">
                  <a href="https://github.com/Arjun256900/instagram_clone" target="_blank" rel="noopener">
                    <span className="ink">App code</span>
                  </a>
                  <a href="https://github.com/Arjun256900/instagram-backend" target="_blank" rel="noopener">
                    <span className="ink">Backend code</span>
                  </a>
                </p>
              </div>
            </motion.div>
            <div className="stage" ref={stage} aria-hidden="true">
              <motion.div
                className="stack"
                style={{ x, y, rotateX, rotateY, rotateZ, scale }}
              >
                {layers.map((l, i) => (
                  <Layer key={l.name} i={i} open={open} active={active}>
                    {l.face}
                  </Layer>
                ))}
              </motion.div>
            </div>
          </div>
          {!still && <Captions pre={pre} v={tease} skip={() => goTo(0.03)} />}
        </div>
      </section>
    </>
  );
}
