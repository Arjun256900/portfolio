import { pick, url } from './media'
import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react'

export const Rise = ({ children, className }: { children: ReactNode; className?: string }) => (
  <motion.div className={className} initial={{ y: 46 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}>{children}</motion.div>
)

export function Nav() {
  const { scrollYProgress } = useScroll()
  return (
    <header className="nav">
      <a href="#top" className="logo">Arjun S V</a>
      <nav aria-label="Main"><a href="#results">Results</a><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
      <motion.div className="bar" style={{ scaleX: scrollYProgress }} />
    </header>
  )
}

const results = [
  ['8th', 'in the world', 'WorldSkills Shanghai, September 2026. I represented India in Mobile Applications Development.'],
  ['Silver', 'for India', 'Taipei Capital Cup WorldSkills 2026, in Taiwan.'],
  ['1st', 'in India', 'IndiaSkills 2026, national champion in Mobile Applications Development.'],
  ['2256', 'on LeetCode', 'Guardian badge, solving in C++.'],
]

// Each result stretches from condensed to wide as it crosses the screen.
function Result({ r }: { r: string[] }) {
  const ref = useRef<HTMLLIElement>(null), still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const w = useTransform(scrollYProgress, [0.15, 1], still ? [125, 125] : [62, 125])
  const fontVariationSettings = useMotionTemplate`"wdth" ${w}`
  return <li ref={ref}><motion.b style={{ fontVariationSettings }}>{r[0]}</motion.b><div><strong>{r[1]}</strong><p>{r[2]}</p></div></li>
}

export const Results = () => (
  <section id="results" className="results"><div className="wrap">
    <h2>Results so far</h2>
    <ul>{results.map(r => <Result key={r[0]} r={r} />)}</ul>
    <Rise><p className="note">I was also felicitated by the Prime Minister of India, Shri Narendra Modi.</p></Rise>
  </div></section>
)

const jobs = [
  { when: 'Aug to Sep 2026', where: 'Surat', role: 'Software Developer Intern', org: 'Jainam Broking Limited', did: ['Built offline-first mobile apps in Flutter, with native Android features added in Kotlin through platform channels.', 'Trained on speed, debugging and feature integration for WorldSkills Shanghai.'] },
  { when: 'May to Jul 2026', where: 'Bangalore', role: 'Android Development Trainee', org: 'Ethnus', did: ['Built complex interfaces with slivers and low-level Flutter primitives, and animations straight on Ticker.', 'Built full apps from timed WorldSkills test projects.'] },
  { when: 'Jul 2025 to Jan 2026', where: 'Chennai', role: 'Flutter Developer Intern', org: 'Syncorb', did: ['Built an expense tracking app with more than 20 screens from Figma designs, working with one other developer.', 'Developed the home, spending, history, debt, bill summary, occasion planner and voice input screens.', 'Used BLoC for state across expenses, savings, goals and debts.'] },
]
export const Experience = () => (
  <section id="experience" className="exp"><div className="wrap">
    <h2>Experience</h2>
    {jobs.map(j => <Rise key={j.org} className="job"><p>{j.when}<br />{j.where}</p><div><h3>{j.org}</h3><p className="role">{j.role}</p></div><ul>{j.did.map(d => <li key={d}>{d}</li>)}</ul></Rise>)}
  </div></section>
)

const skills = [
  ['Mobile', 'Flutter, Dart, Kotlin, native Android, BLoC, Riverpod, GetX, SQLite'],
  ['Backend and web', 'Node.js, Express, Go, REST APIs, RabbitMQ, PostgreSQL, MongoDB, React, Next.js, TypeScript'],
  ['Cloud and DevOps', 'Docker, Kubernetes, GitHub Actions, Git'],
]
export const Skills = () => (
  <section className="skills"><div className="wrap">
    <h2>What I work with</h2>
    {skills.map(([k, v]) => <div className="skill" key={k}><h3>{k}</h3><p>{v}</p></div>)}
    <p className="edu">B.Tech in Information Technology, Chennai Institute of Technology, April 2027. GPA 8.69 out of 10.</p>
  </div></section>
)

const mail = 'alphasva1998@gmail.com'
export function Contact() {
  const [msg, setMsg] = useState('Copy email'), photo = pick('portrait')
  return (
    <footer id="contact" className="contact"><div className="wrap">
      <h2>Need a mobile developer?</h2>
      <p>I'm open to remote and on-site roles, and I can start full-time now.</p>
      <a className="mail" href={`mailto:${mail}`}>{mail}</a>
      <div className="row">
        <button className="btn solid" onClick={() => navigator.clipboard.writeText(mail).then(() => setMsg('Copied'), () => setMsg('Select the address above'))}>{msg}</button>
        <a className="btn" href="https://www.linkedin.com/in/arjun-s-v-6657a027a">LinkedIn</a>
        <a className="btn" href="https://github.com/Arjun256900">GitHub</a>
        <a className="btn" href="https://leetcode.com/u/AR_06/">LeetCode</a>
      </div>
    </div>{photo && <img className="me" src={url(photo, '.webp')} width={photo.w} height={photo.h} loading="lazy" alt="Portrait of Arjun with arms folded" />}</footer>
  )
}
