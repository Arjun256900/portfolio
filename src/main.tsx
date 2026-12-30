import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import { Nav, Results, Experience, Skills, Contact } from './Sections'
import { Hero } from './Hero'
import { Teardown } from './Teardown'
import { Projects } from './Projects'
import { Gallery } from './Gallery'

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <Nav />
    <main>
      <Hero />
      <Results />
      <Gallery />
      <Teardown />
      <Projects />
      <Experience />
      <Skills />
    </main>
    <Contact />
  </MotionConfig>,
)
