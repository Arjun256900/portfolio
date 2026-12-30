import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { album, url, type Media } from './media'

const label = (m: Media, i: number) => `${m.kind === 'video' ? 'Video' : 'Photo'} ${i + 1}${m.place ? `, ${m.place}` : ''}`

// Two rows of photos slide against each other on scroll; "See all" opens the full wall.
function Reel({ items, dir, open }: { items: number[]; dir: 1 | -1; open: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], dir > 0 ? ['0%', '-26%'] : ['-26%', '0%'])
  return <div className="reel" ref={ref}><motion.div style={{ x }}>{items.map(i => <Thumb key={i} i={i} open={open} />)}</motion.div></div>
}
function Thumb({ i, open }: { i: number; open: (i: number) => void }) {
  const m = album[i]
  return <button className="thumb" style={{ aspectRatio: m.w / m.h, flexGrow: m.w / m.h, flexBasis: (m.w / m.h) * 220 }} onClick={() => open(i)} aria-label={`Open ${label(m, i)}`}>
    <img src={url(m, '-s.webp')} loading="lazy" alt="" />{m.kind === 'video' && <i aria-hidden="true" />}
  </button>
}

export function Gallery() {
  const [at, setAt] = useState<number | null>(null), [all, setAll] = useState(false), box = useRef<HTMLDialogElement>(null)
  const go = (d: number) => setAt(i => (i === null ? i : (i + d + album.length) % album.length))
  useEffect(() => { const d = box.current; if (!d) return; if (at !== null && !d.open) d.showModal(); if (at === null && d.open) d.close() }, [at])
  if (!album.length) return null
  const lead = album.slice(0, 16).map((_, i) => i), half = Math.ceil(lead.length / 2), m = at === null ? null : album[at]
  return (
    <section id="photos" className="photos">
      <div className="wrap head"><h2>From the competitions</h2>{album.length > 7 && <button className="btn" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `See all ${album.length}`}</button>}</div>
      {all || album.length < 8 ? <div className={`wrap wall${album.length < 8 ? ' few' : ''}`}>{album.map((x, i) => <Thumb key={x.id} i={i} open={setAt} />)}</div>
        : <><Reel items={lead.slice(0, half)} dir={1} open={setAt} /><Reel items={lead.slice(half)} dir={-1} open={setAt} /></>}
      <dialog ref={box} aria-label="Photo viewer" onClose={() => setAt(null)} onClick={e => e.target === box.current && setAt(null)} onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
        {m && at !== null && <>
          <motion.div key={m.id} className="view" initial={{ scale: 0.94 }} animate={{ scale: 1 }}>
            {m.kind === 'video' ? <video src={url(m, '.mp4')} poster={url(m, '.webp')} controls autoPlay playsInline /> : <img src={url(m, '.webp')} alt={label(m, at)} />}
          </motion.div>
          <div className="row"><button className="btn" onClick={() => go(-1)}>Previous</button><span>{at + 1} of {album.length}</span><button className="btn" onClick={() => go(1)}>Next</button><button className="btn solid" onClick={() => setAt(null)}>Close</button></div>
        </>}
      </dialog>
    </section>
  )
}
