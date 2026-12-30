import { useEffect, useRef, useState, type RefObject } from "react";
import {
  AnimatePresence,
  motion,
  transform,
  useMotionValueEvent,
  type MotionValue,
} from "motion/react";
import { glide } from "./Fluid";
import profile from "./profile.webp";

type Pt = [number, number];
const path: Pt[] = [[0, 0], [560, 0], [560, -420], [1000, -420], [1900, -420], [1900, 120], [1000, 120], [1000, 600]];
const wire = "M" + path.map((p) => p.join(" ")).join("L");
const total = 4240;
const W = 560,
  H = 236;

const nodes = [
  { name: "Gateway", sub: "Single point of contact", x: 1000, y: -420, at: 1420, from: "left", twin: true },
  { name: "Auth", sub: "service", x: 1900, y: -420, at: 2320, from: "left", twin: true },
  { name: "RabbitMQ", sub: "user.created", x: 1900, y: 120, at: 2860, from: "top", twin: false },
  { name: "Profile", sub: "port 6000", x: 1000, y: 120, at: 3760, from: "right", twin: true },
  { name: "MongoDB", sub: "saved", x: 1000, y: 600, at: 4240, from: "top", twin: false },
];

const beats: [number, string][] = [
  [0, "You've seen this screen before."],
  [0.1, "Now follow one sign-up."],
  [0.2, "First stop, the gateway."],
  [0.31, "Auth creates the account."],
  [0.44, "Then it leaves a message and moves on."],
  [0.555, "Profile picks it up when it's ready."],
  [0.675, "If the save fails, it all rolls back."],
  [0.815, "All of that, for one sign-up."],
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
function point(d: number): Pt {
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1],
      [bx, by] = path[i],
      len = Math.abs(bx - ax) + Math.abs(by - ay);
    if (d <= len) return [mix(ax, bx, d / len), mix(ay, by, d / len)];
    d -= len;
  }
  return path[path.length - 1];
}
// How far the request has travelled. It pauses in each service, fails at the database
// (0.67), runs back to Auth, then goes all the way through.
const travel = transform(
  [0.11, 0.22, 0.3, 0.36, 0.43, 0.48, 0.55, 0.61, 0.635, 0.665, 0.7, 0.78, 0.82, 0.9],
  [0, 1420, 1420, 2320, 2320, 2860, 2860, 3760, 3760, 4100, 4100, 2320, 2320, total],
  { ease: (t: number) => t * t * (3 - 2 * t) },
);

export type Frame = { w: number; h: number; sx: number; sy: number; sw: number };
export type Pose = { x: number; y: number; scale: number; home: number };

// Draws one frame and returns where the phone belongs in it.
export function draw(svg: SVGSVGElement, v: number, f: Frame): Pose {
  const wide = f.w > f.h * 1.05,
    body = f.h - 56,
    u = Math.min(f.w / 900, body / 760),
    fx = wide ? 0.69 * f.w : f.w / 2,
    d = travel(v),
    failing = v > 0.665 && v < 0.8,
    reach = v < 0.665 ? d : Math.max(4100, d);

  // Camera: close on the phone, follow the request, pull back, settle on the phone.
  const out = smooth(v, 0.05, 0.19),
    back = smooth(v, 0.79, 0.88),
    home = smooth(v, 0.925, 1);
  let cx = 0,
    cy = 0;
  for (let i = -4; i <= 4; i++) {
    const p = point(travel(v + i * 0.007));
    cx += p[0] / 9;
    cy += p[1] / 9;
  }
  const fit = Math.min((f.w * 0.88) / 2440, (body * 0.62) / 1330);
  const shots = [
    { cx: 0, cy: wide ? -70 : -20, z: u * (wide ? 1.3 : 1.75), x: wide ? 0.68 * f.w : f.w / 2, y: 56 + body * (wide ? 0.5 : 0.42) },
    { cx, cy, z: u * 1.2, x: fx, y: 56 + body * 0.42 },
    { cx: 1015, cy: 85, z: fit, x: f.w / 2, y: 56 + body * 0.4 },
    { cx: 0, cy: 0, z: f.sw / 300, x: f.sx, y: f.sy },
  ];
  const cam = [out, back, home].reduce(
    (a, t, i) => {
      const b = shots[i + 1];
      return {
        cx: mix(a.cx, b.cx, t),
        cy: mix(a.cy, b.cy, t),
        z: Math.exp(mix(Math.log(a.z), Math.log(b.z), t)),
        x: mix(a.x, b.x, t),
        y: mix(a.y, b.y, t),
      };
    },
    shots[0],
  );

  const q = (s: string) => svg.querySelector(s) as SVGElement;
  q(".world").setAttribute(
    "transform",
    `translate(${cam.x} ${cam.y}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`,
  );
  q(".wires").style.opacity = String(1 - smooth(home, 0, 0.45));
  q(".trail").setAttribute("stroke-dasharray", `${reach} ${total + 9}`);
  q(".live").setAttribute("stroke-dasharray", `${d} ${total + 9}`);

  const [px, py] = point(d),
    pulse = q(".pulse");
  pulse.setAttribute("transform", `translate(${px} ${py})`);
  pulse.style.opacity = String(smooth(v, 0.09, 0.115) * (1 - smooth(home, 0, 0.2)));
  pulse.classList.toggle("undo", failing);
  const tag = q(".pulse text");
  const says = failing ? "roll back" : d < 2320 ? "sign-up" : "user.created";
  if (tag.textContent !== says) tag.textContent = says;

  svg.querySelectorAll<SVGGElement>(".node").forEach((g, i) => {
    const n = nodes[i],
      side = n.from === "left" || n.from === "right",
      half = (side ? W : H) / 2;
    const show = smooth(reach, n.at - half - 330, n.at - half - 40);
    // The block floods from the side the request enters and drains if it is undone.
    const fill = clamp((d - (n.at - half)) / half);
    const k = smooth(home, i * 0.07, 0.62 + i * 0.07);
    g.setAttribute(
      "transform",
      `translate(${mix(n.x, 0, k)} ${mix(n.y, 0, k)}) scale(${mix(1, 0.2, k)})`,
    );
    g.style.opacity = String(show * (1 - smooth(k, 0.75, 1)));
    const r = g.querySelector(".fill")!;
    const across = (1 - fill) * 100;
    (r as SVGElement).style.clipPath =
      n.from === "left" ? `inset(0 ${across}% 0 0)`
      : n.from === "right" ? `inset(0 0 0 ${across}%)`
      : `inset(0 0 ${across}% 0)`;
    g.querySelectorAll<SVGTextElement>(".label").forEach((t) => {
      t.style.fontVariationSettings = `"wdth" ${mix(62, 112, show)}`;
    });
    const twin = g.querySelector(".twin");
    if (twin) {
      const o = smooth(v, 0.83, 0.9) * 34;
      twin.setAttribute("transform", `translate(${o} ${-o})`);
    }
  });
  return {
    x: cam.x - cam.cx * cam.z - f.sx,
    y: cam.y - cam.cy * cam.z - f.sy,
    scale: (cam.z * 300) / f.sw,
    home,
  };
}

const Face = ({ n, sub = n.sub }: { n: (typeof nodes)[number]; sub?: string }) => (
  <>
    <rect x={-W / 2} y={-H / 2} width={W} height={H} />
    <text className="label" x={-W / 2 + 34} y={26}>
      {n.name}
    </text>
    <text className="sub" x={-W / 2 + 38} y={78}>
      {sub}
    </text>
  </>
);

export function SystemMap({
  svg,
  phone,
}: {
  svg: RefObject<SVGSVGElement | null>;
  phone?: boolean;
}) {
  return (
    <svg ref={svg} className="map" aria-hidden="true">
      <g className="world">
        <g className="wires">
          <path className="trail" d={wire} />
          <path className="live" d={wire} />
        </g>
        {phone && <image href={profile} x="-150" y="-322" width="300" height="644" />}
        <g className="pulse">
          <rect x="-24" y="-24" width="48" height="48" />
          <text x="40" y="-34" />
        </g>
        {nodes.map((n) => (
          <g key={n.name} className="node">
            {n.twin && <rect className="twin" x={-W / 2} y={-H / 2} width={W} height={H} />}
            <g className="idle">
              <Face n={n} sub={n.sub === "saved" ? "not saved yet" : n.sub} />
            </g>
            <g className="fill">
              <Face n={n} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

const beatAt = (v: number) =>
  v > 0.945 ? -1 : beats.filter(([t]) => v >= t).length - 1;

// pre is the opening sentence, v the tease that follows it. The sentence speaks for
// itself at first, so it has no caption until its question.
const ask = "Shall we look at the one I built?";
export function Captions({
  pre,
  v,
  skip,
}: {
  pre: MotionValue<number>;
  v: MotionValue<number>;
  skip: () => void;
}) {
  const now = () => {
    const t = pre.get();
    if (t < 0.5) return "";
    return t < 0.95 ? ask : (beats[beatAt(v.get())]?.[1] ?? "");
  };
  const [text, setText] = useState(now),
    [over, setOver] = useState(false);
  const update = () => {
    setText(now());
    setOver(beatAt(v.get()) < 0);
  };
  useMotionValueEvent(pre, "change", update);
  useMotionValueEvent(v, "change", update);
  return (
    <>
      <p className="sr">
        I like Microservices and Distributed Systems. Shall we look at the one I
        built? One sign-up in this app passes through an API gateway, an auth service, a
        RabbitMQ queue and a profile service before it is saved in MongoDB. If the
        save fails, it all rolls back.
      </p>
      <div className="wrap says" aria-hidden="true">
        <AnimatePresence initial={false}>
          {text && (
            <motion.p
              key={text}
              initial={{ clipPath: "inset(0% 100% 0% 0%)", y: 26 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", y: 0 }}
              exit={{ clipPath: "inset(0% 0% 100% 0%)", y: -26 }}
              transition={{ duration: 0.55, ease: glide }}
            >
              <span>{text}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <motion.button
        className="skip"
        initial={false}
        animate={{ y: over ? "120%" : "0%" }}
        transition={{ duration: 0.5, ease: glide }}
        tabIndex={over ? -1 : 0}
        onClick={skip}
      >
        <span className="ink">Skip to the breakdown</span>
      </motion.button>
    </>
  );
}

// With reduced motion there is no camera move: the finished map simply sits on the page.
export function StillMap() {
  const box = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const paint = () => {
      if (!box.current || !svg.current) return;
      const { width: w, height: h } = box.current.getBoundingClientRect();
      draw(svg.current, 0.92, { w, h, sx: 0, sy: 0, sw: 300 });
    };
    const watch = new ResizeObserver(paint);
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <>
    <div className="stillsay">
      <p className="wrap">
        I like Microservices and Distributed Systems. Shall we look at the one I
        built?
      </p>
    </div>
    <div className="stillmap" ref={box}>
      <SystemMap svg={svg} phone />
      <div className="wrap says">
        <p>
          <span>All of this runs for one sign-up.</span>
        </p>
      </div>
    </div>
    </>
  );
}
