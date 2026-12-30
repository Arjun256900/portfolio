import type { RefObject } from "react";

// The opening sentence of the clone section acts out what it says. "Microservices" splits
// into separate blocks, "Distributed Systems" scatters into a network, and the whole
// network then falls into the spot where the phone appears.
const chunks = ["Mic", "ro", "ser", "vi", "ces"];
const Piece = ({ children }: { children: string }) => <span className="piece">{children}</span>;

export const Prelude = ({ box }: { box: RefObject<HTMLDivElement | null> }) => (
  <div className="prelude" ref={box} aria-hidden="true">
    <svg>
      <path />
    </svg>
    <p className="wrap">
      <span className="plain">I like</span>
      <br />
      {chunks.map((c) => (
        <Piece key={c}>{c}</Piece>
      ))}
      <br />
      <span className="plain">and </span>
      {[..."Distributed"].map((c, i) => (
        <Piece key={i}>{c}</Piece>
      ))}
      <br />
      {[..."Systems"].map((c, i) => (
        <Piece key={i}>{c}</Piece>
      ))}
      <span className="plain">.</span>
    </p>
  </div>
);

export type Piece = { el: HTMLElement; x: number; y: number };
export const measurePieces = (box: HTMLElement): Piece[] =>
  [...box.querySelectorAll<HTMLElement>(".piece")].map((el) => ({
    el,
    x: el.offsetLeft + el.offsetWidth / 2,
    y: el.offsetTop + el.offsetHeight / 2,
  }));

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Draws one frame. t runs 0 to 1; w and h are the screen, (px, py) is the phone.
// Returns how far the phone has grown.
export function drawPrelude(
  box: HTMLElement,
  pieces: Piece[],
  t: number,
  w: number,
  h: number,
  px: number,
  py: number,
) {
  box.style.visibility = t >= 1 ? "hidden" : "visible";
  if (t >= 1) return 1;
  const cols = w > h ? 8 : 4,
    rows = Math.ceil(pieces.length / cols),
    em = parseFloat(getComputedStyle(pieces[0].el).fontSize);
  let d = "";
  pieces.forEach(({ el, x, y }, i) => {
    const micro = i < chunks.length,
      wait = (i / pieces.length) * 0.1,
      split = micro ? smooth(t, 0.17 + wait, 0.3) : smooth(t, 0.26 + wait, 0.36 + wait),
      spread = smooth(t, 0.32 + wait, 0.52 + wait),
      gather = smooth(t, 0.72 + wait, 0.88 + wait);
    // An even but shuffled grid, nudged so it doesn't look like one.
    const slot = (i * 7 + 3) % (cols * rows),
      c = (slot % cols) + 0.5 + Math.sin(i * 2.4) * 0.24,
      r = Math.floor(slot / cols) + 0.5 + Math.cos(i * 3.7) * 0.2;
    const nx = mix(x + (micro ? split * (i + 0.3) * em * 0.26 : 0), w * mix(0.04, 0.96, c / cols), spread),
      ny = mix(y, 56 + (h - 56) * mix(0.05, 0.68, r / rows), spread);
    const gx = mix(nx, px, gather),
      gy = mix(ny, py, gather),
      s = mix(1, 0.6, spread) * mix(1, 0.15, gather);
    el.style.transform = `translate(${gx - x}px, ${gy - y}px) scale(${s})`;
    el.style.opacity = String(1 - smooth(gather, 0.8, 1));
    // Each block switches on whole, one after another; CSS softens the switch.
    el.classList.toggle("on", split > 0.25);
    d += `${i ? "L" : "M"}${gx.toFixed(1)} ${gy.toFixed(1)}`;
  });
  const path = box.querySelector("path")!;
  path.setAttribute("d", d);
  path.style.opacity = String(smooth(t, 0.44, 0.6) * (1 - smooth(t, 0.9, 0.98)));
  box.querySelectorAll<HTMLElement>(".plain").forEach((el) => {
    el.style.opacity = String(1 - smooth(t, 0.28, 0.38));
  });
  return smooth(t, 0.76, 1);
}
