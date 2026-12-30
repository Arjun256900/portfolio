import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { pick, url } from './media'

const lines = ['I build mobile apps.', 'WorldSkills ranked', 'me 8th in the world.']

export function Hero() {
  const ref = useRef<HTMLElement>(null), still = useReducedMotion(), photo = pick('hero')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [1, 1.18])
  const x = useTransform(scrollYProgress, [0, 1], still ? ['0%', '0%'] : ['0%', '-30%'])
  return (
    <section ref={ref} id="top" className="hero">
      <div className="wrap copy">
        <h1>{lines.map((l, i) => <span key={l}><motion.span initial={{ y: '60%' }} animate={{ y: 0 }} transition={{ delay: i * 0.09, type: 'spring', stiffness: 130, damping: 17 }}>{l} </motion.span></span>)}</h1>
        <p>I'm Arjun S V, a Flutter and Android developer from Chennai. I represented India in Mobile Applications Development at WorldSkills Shanghai 2026. I can start full-time now, and I graduate in April 2027.</p>
        <div className="row"><a className="btn solid" href="#contact">Hire me</a><a className="btn" href="#work">See my work</a></div>
      </div>
      {photo && <div className="pic"><motion.img style={{ scale }} src={url(photo, '.webp')} width={photo.w} height={photo.h} alt="Arjun in a headset, coding at a WorldSkills Shanghai workstation with the Indian flag beside the monitor" /></div>}
      <motion.div className="name" aria-hidden="true" style={{ x }}>ARJUN S V</motion.div>
    </section>
  )
}
