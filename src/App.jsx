import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import ParticleNetwork from './components/background/ParticleNetwork'
import Preloader from './components/Preloader'
import SmoothScroll from './components/SmoothScroll'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Services from './sections/Services'
import Playground from './sections/Playground'
import Contact from './sections/Contact'
import Footer from './components/Footer'
import { useTheme } from './hooks/useTheme'

function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-svh bg-[var(--bg)] text-[var(--text)]">
        <ParticleNetwork />
        <div className="relative z-10">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:bg-[var(--invert-bg)] focus:px-4 focus:py-2 focus:text-[var(--invert-text)]"
          >
            Skip to content
          </a>
          <Preloader />
          <SmoothScroll />
          <Navbar theme={theme} onToggleTheme={toggleTheme} />
          <main id="main">
            <Hero />
            <About />
            <Skills />
            <Projects />
            <Services />
            <Playground />
            <Contact />
          </main>
          <Footer />
        </div>
      </div>
    </MotionConfig>
  )
}

export default App
