import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { motion, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { Btn, glide } from './Fluid'
import { album, url, type Media } from './media'

const label = (m: Media, i: number) => `${m.kind === 'video' ? 'Video' : 'Photo'} ${i + 1}${m.place ? `, ${m.place}` : ''}`
const ratio = (m: Media) => m.w / m.h

// Two rows of photos slide against each other on scroll; "See all" opens the full wall.
function Reel({ items, dir, open }: { items: number[]; dir: 1 | -1; open: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], dir > 0 ? ['0%', '-26%'] : ['-26%', '0%'])
  return <div className="reel" ref={ref}><motion.div style={{ x }}>{items.map((i, n) => <Thumb key={i} i={i} n={n} open={open} />)}</motion.div></div>
}

// On hover the photo leans toward the pointer inside its frame.
function Thumb({ i, n, open }: { i: number; n: number; open: (i: number) => void }) {
  const m = album[i], still = useReducedMotion(), soft = { stiffness: 140, damping: 20 }
  const x = useSpring(0, soft), y = useSpring(0, soft), scale = useSpring(1, soft)
  const rest = () => { x.set(0); y.set(0); scale.set(1) }
  return <motion.button className="thumb" data-shot={i} style={{ aspectRatio: ratio(m), '--r': ratio(m), flexBasis: ratio(m) * 220 } as CSSProperties} onClick={() => open(i)} aria-label={`Open ${label(m, i)}`}
    initial={{ y: 90 + Math.min(n, 4) * 60 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '0px 0px 25% 0px' }} transition={{ duration: 1.1, delay: Math.min(n, 4) * 0.06, ease: glide }}
    onPointerMove={e => {
      if (still || e.pointerType !== 'mouse') return
      const b = e.currentTarget.getBoundingClientRect()
      scale.set(1.1); x.set(-((e.clientX - b.left) / b.width - 0.5) * b.width * 0.08); y.set(-((e.clientY - b.top) / b.height - 0.5) * b.height * 0.08)
    }} onPointerLeave={rest}>
    <motion.img style={{ x, y, scale }} src={url(m, '-s.webp')} loading="lazy" alt="" />{m.kind === 'video' && <i aria-hidden="true" />}
  </motion.button>
}

export function Gallery() {
  const [at, setAt] = useState<number | null>(null), [dir, setDir] = useState(0), [all, setAll] = useState(false)
  const box = useRef<HTMLDialogElement>(null), sec = useRef<HTMLElement>(null), still = useReducedMotion()
  const go = (d: number) => { setDir(d); setAt(i => (i === null ? i : (i + d + album.length) % album.length)) }
  useLayoutEffect(() => { const d = box.current; if (!d) return; if (at !== null && !d.open) d.showModal(); if (at === null && d.open) d.close() }, [at])

  // The photo grows out of its thumbnail and shrinks back into it. Browsers without
  // view transitions just open and close the viewer.
  const morph = (from: number | null, to: number | null) => {
    const swap = () => { setDir(0); setAt(to) }
    if (still || !document.startViewTransition) return swap()
    const thumb = (i: number | null) => sec.current?.querySelector<HTMLElement>(`[data-shot="${i}"]`)
    const a = thumb(from), b = thumb(to)
    if (to !== null && b) b.style.viewTransitionName = 'shot'
    const t = document.startViewTransition(() => {
      if (b) b.style.viewTransitionName = ''
      flushSync(swap)
      if (to === null && a) a.style.viewTransitionName = 'shot'
    })
    t.finished.finally(() => { if (a) a.style.viewTransitionName = '' })
  }
  const open = (i: number) => morph(null, i), close = () => at !== null && morph(at, null)

  // The next photos are fetched early, so moving between them never shows a blank.
  useEffect(() => { if (at !== null) for (const d of [1, -1]) { const m = album[(at + d + album.length) % album.length]; new Image().src = url(m, '.webp') } }, [at])

  // The red field opens out from the middle as it arrives.
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'start 25%'] })
  const side = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [22, 0])
  const clipPath = useMotionTemplate`inset(0% ${side}% 0% ${side}%)`

  if (!album.length) return null
  const lead = album.slice(0, 16).map((_, i) => i), half = Math.ceil(lead.length / 2), m = at === null ? null : album[at]
  const few = album.length < 5
  return (
    <motion.section ref={sec} id="photos" className="photos" style={{ clipPath }}>
      <div className="wrap head"><h2>From the competitions</h2>{album.length > 7 && <Btn expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `See all ${album.length}`}</Btn>}</div>
      {all || album.length < 8 ? <div className={`wrap wall${few ? ' few' : ''}`} style={few ? { '--sum': album.reduce((s, x) => s + ratio(x), 0) } as CSSProperties : undefined}>{album.map((x, i) => <Thumb key={x.id} i={i} n={i} open={open} />)}</div>
        : <><Reel items={lead.slice(0, half)} dir={1} open={open} /><Reel items={lead.slice(half)} dir={-1} open={open} /></>}
      <dialog ref={box} aria-label="Photo viewer" onCancel={e => { e.preventDefault(); close() }} onClose={() => setAt(null)} onClick={e => (e.target === box.current || (e.target as HTMLElement).className === 'view') && close()} onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
        {m && at !== null && <>
          <div className="view">
            <motion.div key={m.id} className="shot" style={{ '--r': ratio(m), backgroundImage: `url(${url(m, '-s.webp')})` } as CSSProperties} initial={dir ? { x: dir * 120, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              drag={m.kind === 'photo' && album.length > 1 ? 'x' : false} dragSnapToOrigin dragElastic={0.6} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 80 || Math.abs(i.velocity.x) > 500) go(i.offset.x < 0 ? 1 : -1) }}>
              {m.kind === 'video' ? <video src={url(m, '.mp4')} poster={url(m, '.webp')} controls autoPlay playsInline /> : <img src={url(m, '.webp')} alt={label(m, at)} draggable={false} />}
            </motion.div>
          </div>
          <div className="row"><Btn onClick={() => go(-1)}>Previous</Btn><span>{at + 1} of {album.length}</span><Btn onClick={() => go(1)}>Next</Btn><Btn solid onClick={close}>Close</Btn></div>
        </>}
      </dialog>
    </motion.section>
  )
}
