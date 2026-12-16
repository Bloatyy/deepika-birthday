import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { AudioProvider } from './lib/audio'
import { countdown, site } from './data/content'
import { fill } from './lib/text'
import { measureClockOffset, parseTarget } from './lib/time'
import CountdownPage from './components/Countdown'
import Starfield from './components/Starfield'
import MusicToggle from './components/MusicToggle'
import CustomCursor from './components/CustomCursor'

// The birthday experience is a separate chunk: the countdown page opens instantly, and the
// rest is fetched quietly in the background so the midnight switch has nothing left to load.
const loadExperience = () => import('./components/Experience')
const Experience = lazy(loadExperience)

/** Preview helpers – they only work with the secret key from the content file. */
function readParams() {
  const q = new URLSearchParams(window.location.search)
  const peek = q.get('peek') === countdown.previewKey
  const raw = peek ? q.get('in') : null
  const inSeconds = raw !== null && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : null
  return { peek, inSeconds }
}

export default function App() {
  const params = useMemo(readParams, [])
  const target = useMemo(
    () => (params.inSeconds !== null ? Date.now() + params.inSeconds * 1000 : parseTarget(countdown.target)),
    [params],
  )

  // phase: 'boot' → 'countdown' → 'birthday'
  const [phase, setPhase] = useState('boot')
  const [flash, setFlash] = useState(false) // the golden bloom at midnight
  const [cinematic, setCinematic] = useState(false) // true when the page was open as midnight hit
  const offset = useRef(0) // server clock − device clock
  const getNow = useCallback(() => Date.now() + offset.current, [])

  // Decide which phase to open in – after checking the clock against the server (max ~1.5 s).
  useEffect(() => {
    let decided = false
    const decide = () => {
      if (decided) return
      decided = true
      setPhase(getNow() >= target ? 'birthday' : 'countdown')
    }
    if ((countdown.bypass || params.peek) && params.inSeconds === null) {
      decided = true
      setPhase('birthday')
      return undefined
    }
    if (params.inSeconds !== null) {
      decide()
      return undefined
    }
    measureClockOffset().then((o) => {
      if (o !== null) offset.current = o
      decide()
    })
    const t = setTimeout(decide, 1500)
    return () => clearTimeout(t)
  }, [params, target, getNow])

  // Warm up the birthday chunk while she watches the numbers.
  useEffect(() => {
    if (phase !== 'countdown') return undefined
    const id = window.setTimeout(loadExperience, 1200)
    return () => clearTimeout(id)
  }, [phase])

  useEffect(() => {
    document.title = phase === 'birthday' ? fill(site.birthdayPageTitle) : site.pageTitle
  }, [phase])

  const handleZero = useCallback(() => {
    loadExperience()
    setCinematic(true)
    setFlash(true)
    window.setTimeout(() => setPhase('birthday'), 1100)
    window.setTimeout(() => setFlash(false), 1700)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <div className="grain" aria-hidden />
        <CustomCursor />
        <MusicToggle />

        {phase === 'boot' && (
          <div className="relative min-h-[100dvh] overflow-hidden bg-[radial-gradient(130%_100%_at_50%_0%,#86275f_0%,#46102f_46%,#260918_100%)]">
            <Starfield dust={14} shooting={false} />
          </div>
        )}

        {phase === 'countdown' && <CountdownPage target={target} getNow={getNow} onZero={handleZero} />}

        {phase === 'birthday' && (
          <Suspense fallback={<div className="min-h-[100dvh] bg-midnight-950" />}>
            <Experience cinematic={cinematic} />
          </Suspense>
        )}

        {/* golden bloom that covers the swap from countdown to birthday */}
        <AnimatePresence>
          {flash && (
            <motion.div
              key="bloom"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 1.8, ease: 'easeInOut' } }}
              transition={{ duration: 1, ease: 'easeIn' }}
              className="pointer-events-none fixed inset-0 z-[120] bg-[radial-gradient(circle_at_50%_50%,#fffaf0_0%,#f3e4bf_32%,#ffa8cb_78%,#d94f86_100%)]"
            />
          )}
        </AnimatePresence>
      </AudioProvider>
    </MotionConfig>
  )
}
