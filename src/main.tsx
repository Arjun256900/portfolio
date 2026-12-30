import { useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/archivo/wdth.css";
import "./styles.css";
import { Nav, Results, Experience, Skills, Contact } from "./Sections";
import { Intro, shouldPlay } from "./Intro";
import type { Phase } from "./Line";
import { Hero } from "./Hero";
import { Teardown } from "./Teardown";
import { Projects } from "./Projects";
import { Gallery } from "./Gallery";

import { Analytics } from "@vercel/analytics/react";

function App() {
  const [phase, setPhase] = useState<Phase>(() =>
    shouldPlay() ? "cards" : "done",
  );
  const done = useCallback(() => setPhase("done"), []);
  const line = useCallback(() => setPhase("line"), []);
  return (
    <MotionConfig reducedMotion="user">
      <Intro phase={phase} line={line} done={done} />
      <Nav ready={phase === "done"} />
      <main>
        <Hero phase={phase} />
        <Results />
        <Gallery />
        <Teardown />
        <Projects />
        <Experience />
        <Skills />
      </main>
      <Contact />
      <Analytics />
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
