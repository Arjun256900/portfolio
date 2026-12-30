import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import profile from './profile.webp'

// A closed phone that comes apart, as you scroll, into the five
// layers of the Instagram clone. Every label is taken from the two public repos.
const layers: { name: string; text: string; face: ReactNode }[] = [
  { name: 'Flutter app', text: 'Feed, reels, stories, chat and profile screens, in light and dark themes.', face: <img src={profile} alt="" /> },
  { name: 'Riverpod state', text: 'Sign-up and profile data sit in providers, so screens only rebuild when their data changes.', face: <div className="face"><b>signupProvider</b><i>email</i><i>username</i><i>password</i><b>profileProvider</b><i>name</i><i>bio</i><i>isPrivate</i></div> },
  { name: 'API gateway', text: 'One entrance for the app. It checks the Firebase token on protected routes and forwards the request.', face: <div className="face"><b>/api/auth</b><i>open to all</i><i>auth-service :5000</i><b>/api/profile</b><i>token required</i><i>profile-service :6000</i></div> },
  { name: 'Services and events', text: 'Auth creates the account and publishes an event. Profile picks it up and saves to MongoDB. If the event fails, the new account is rolled back.', face: <div className="face"><b>auth-service</b><em>user.created</em><b>RabbitMQ</b><em>user.created</em><b>profile-service</b><i>MongoDB</i></div> },
  { name: 'Kubernetes', text: 'Two copies of each service, with health checks, resource limits and an Nginx ingress in front.', face: <div className="face pods">{['gateway', 'gateway', 'auth', 'auth', 'profile', 'profile', 'rabbitmq'].map((p, i) => <span key={i}>{p}</span>)}</div> },
]

function Layer({ i, open, active, children }: { i: number; open: MotionValue<number>; active: number; children: ReactNode }) {
  const z = useTransform(open, v => (2 - i) * (9 + v * 118))
  return <motion.div className={`slab${active === i ? ' on' : ''}${active >= 0 && active !== i ? ' off' : ''}`} style={{ z }}>{children}</motion.div>
}

export function Teardown() {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.0005 })
  const open = useTransform(p, [0.02, 0.2], [0, 1])
  const [active, setActive] = useState(-1)
  useMotionValueEvent(scrollYProgress, 'change', v => setActive(v < 0.1 ? -1 : Math.min(4, Math.floor((v - 0.1) / 0.18))))

  const px = useMotionValue(0), py = useMotionValue(0)
  const mx = useSpring(px, { stiffness: 80, damping: 16 }), my = useSpring(py, { stiffness: 80, damping: 16 })
  const rotateX = useTransform(() => 14 + open.get() * 44 - my.get() * 10)
  const rotateZ = useTransform(() => -9 - open.get() * 31)
  const rotateY = useTransform(() => (1 - open.get()) * (mx.get() * 22 - 16))
  const scale = useTransform(open, [0, 1], [1, 0.74])

  return (
    <section ref={ref} id="clone" className="tear" onPointerMove={e => { if (still || e.pointerType !== 'mouse') return; px.set(e.clientX / innerWidth - 0.5); py.set(e.clientY / innerHeight - 0.5) }}>
      <div className="pin">
        <div className="wrap tgrid">
          <div className="tcopy">
            <div className="steps">
              <h2>Inside my Instagram clone</h2>
              <ol>
                {layers.map((l, i) => <li key={l.name} className={active === i ? 'on' : ''}><h3>{l.name}</h3><div><p>{l.text}</p></div></li>)}
              </ol>
              <p className="links"><a href="https://github.com/Arjun256900/instagram_clone">App code</a><a href="https://github.com/Arjun256900/instagram-backend">Backend code</a></p>
            </div>
          </div>
          <div className="stage" aria-hidden="true">
            <motion.div className="stack" style={{ rotateX, rotateY, rotateZ, scale }}>
              {layers.map((l, i) => <Layer key={l.name} i={i} open={open} active={active}>{l.face}</Layer>)}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
