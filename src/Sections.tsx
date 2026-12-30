import { pick, url } from "./media";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Btn, glide } from "./Fluid";

export const Rise = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <motion.div
    className={className}
    initial={{ y: 46 }}
    whileInView={{ y: 0 }}
    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    transition={{ type: "spring", stiffness: 120, damping: 20 }}
  >
    {children}
  </motion.div>
);

const links = [
  ["results", "Results"],
  ["photos", "Gallery"],
  ["work", "Work"],
  ["experience", "Experience"],
  ["contact", "Contact"],
];

// One red block marks where you are. It slides to whatever you point at, then back.
export function Nav({ ready }: { ready: boolean }) {
  const { scrollYProgress } = useScroll();
  const [here, setHere] = useState(""),
    [over, setOver] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            setHere(e.target.id === "clone" ? "work" : e.target.id);
        }),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    ["top", "clone", ...links.map((l) => l[0])].forEach((id) => {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, []);
  const mark = over || here;
  return (
    <motion.header
      className="nav"
      layoutRoot
      initial={false}
      animate={{ y: ready ? "0%" : "-110%" }}
      transition={{ duration: 0.8, delay: 0.3, ease: glide }}
    >
      <a href="#top" className="logo">
        Arjun S V
      </a>
      <nav aria-label="Main" onPointerLeave={() => setOver("")}>
        {links.map(([id, name]) => (
          <a
            key={id}
            href={`#${id}`}
            className={mark === id ? "on" : ""}
            aria-current={here === id ? "true" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOver(id)}
          >
            {mark === id && (
              <motion.i
                layoutId="mark"
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
              />
            )}
            <span>{name}</span>
          </a>
        ))}
      </nav>
      <motion.div className="bar" style={{ scaleX: scrollYProgress }} />
    </motion.header>
  );
}

const results = [
  [
    "8th",
    "in the world",
    "WorldSkills Shanghai 2026. I represented India in Mobile Applications Development.",
  ],
  ["Silver", "for India", "Taipei Capital Cup WorldSkills 2026, in Taiwan."],
  ["1st", "in India", "national champion in Mobile Applications Development."],
];

// Each result stretches from condensed to wide as it crosses the screen.
function Result({ r }: { r: string[] }) {
  const ref = useRef<HTMLLIElement>(null),
    still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const w = useTransform(
    scrollYProgress,
    [0.15, 1],
    still ? [125, 125] : [62, 125],
  );
  const fontVariationSettings = useMotionTemplate`"wdth" ${w}`;
  return (
    <li ref={ref}>
      <motion.b style={{ fontVariationSettings }}>{r[0]}</motion.b>
      <div>
        <strong>{r[1]}</strong>
        <p>{r[2]}</p>
      </div>
    </li>
  );
}

export const Results = () => (
  <section id="results" className="results">
    <div className="wrap">
      <h2>Nation's pride</h2>
      <ul>
        {results.map((r) => (
          <Result key={r[0]} r={r} />
        ))}
      </ul>
      <Rise>
        <p className="note">
          I was felicitated by the Prime Minister of India, Shri Narendra Modi.
        </p>
      </Rise>
    </div>
  </section>
);

const jobs = [
  {
    when: "Aug to Sep 2026",
    where: "Surat",
    role: "Software Developer Intern",
    org: "Jainam Broking Limited",
    did: [
      "Built offline-first mobile apps in Flutter, with native Android features added in Kotlin through platform channels.",
      "Trained on speed, debugging and feature integration for WorldSkills Shanghai.",
    ],
  },
  {
    when: "May to Jul 2026",
    where: "Bangalore",
    role: "Android Development Trainee",
    org: "Ethnus",
    did: [
      "Built complex interfaces with slivers and low-level Flutter primitives, and animations straight on Ticker.",
      "Built full apps from timed WorldSkills test projects.",
    ],
  },
  {
    when: "Jul 2025 to Jan 2026",
    where: "Chennai",
    role: "Flutter Developer Intern",
    org: "Syncorb",
    did: [
      "Built an expense tracking app with more than 20 screens",
      "Used BLoC for state across expenses, savings, goals and debts.",
    ],
  },
];
export const Experience = () => (
  <section id="experience" className="exp">
    <div className="wrap">
      <h2>Experience</h2>
      {jobs.map((j) => (
        <Rise key={j.org} className="job">
          <p>
            {j.when}
            <br />
            {j.where}
          </p>
          <div>
            <h3>{j.org}</h3>
            <p className="role">{j.role}</p>
          </div>
          <ul>
            {j.did.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </Rise>
      ))}
    </div>
  </section>
);

const skills = [
  ["Cloud and DevOps", "AWS, Docker, Kubernetes, Git"],
  [
    "Backend and web",
    "Node.js, Express, Go, REST APIs, RabbitMQ, PostgreSQL, MongoDB, React, Next.js, TypeScript",
  ],
  [
    "Mobile",
    "Flutter, Dart, Kotlin, native Android, BLoC, Riverpod, GetX, SQLite",
  ],
];
export const Skills = () => (
  <section className="skills">
    <div className="wrap">
      <h2>What I work with</h2>
      {skills.map(([k, v]) => (
        <div className="skill" key={k}>
          <h3>{k}</h3>
          <p>{v}</p>
        </div>
      ))}
    </div>
  </section>
);

const mail = "alphasva1998@gmail.com";
export function Contact() {
  const [msg, setMsg] = useState("Copy email"),
    photo = pick("portrait");
  return (
    <footer id="contact" className="contact">
      <div className="wrap">
        <h2>Need a software developer?</h2>
        <p>
          I'm open to remote and on-site roles, and I can start full-time now.
        </p>
        <a className="mail" href={`mailto:${mail}`}>
          <span className="ink">{mail}</span>
        </a>
        <div className="row">
          <Btn
            solid
            onClick={() =>
              navigator.clipboard.writeText(mail).then(
                () => setMsg("Copied"),
                () => setMsg("Select the address above"),
              )
            }
          >
            {msg}
          </Btn>
          <Btn href="https://www.linkedin.com/in/arjun-s-v-6657a027a">
            LinkedIn
          </Btn>
          <Btn href="https://github.com/Arjun256900">GitHub</Btn>
          <Btn href="https://leetcode.com/u/AR_06/">LeetCode</Btn>
        </div>
      </div>
      {photo && (
        <img
          className="me"
          src={url(photo, ".webp")}
          width={photo.w}
          height={photo.h}
          loading="lazy"
          alt="Portrait of Arjun with arms folded"
        />
      )}
    </footer>
  );
}
