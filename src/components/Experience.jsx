import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { jumpTo } from '../lib/hooks'
import { useAudio } from '../lib/audio'
import { clearConfetti } from '../lib/confetti'
import Atmosphere from './Atmosphere'
import BirthdayReveal from './BirthdayReveal'
import Journey from './Journey'

/**
 * Phase 2 – everything after midnight.
 * The reveal screen waits until she presses the button; the journey
 * is only mounted then, so photos and videos load exactly when they're needed.
 */
export default function Experience({ cinematic }) {
  const [begun, setBegun] = useState(false)
  const [run, setRun] = useState(0) // bump to replay the journey from scratch
  const [curtain, setCurtain] = useState(false)
  const journeyRef = useRef(null)
  const timers = useRef([])
  const { start: startMusic } = useAudio()

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  // Fade to midnight → jump to the top of the journey → fade back in.
  const goToJourney = useCallback((mutate) => {
    setCurtain(true)
    later(() => {
      mutate()
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = journeyRef.current
          if (el) jumpTo(el.getBoundingClientRect().top + window.scrollY)
          clearConfetti()
          later(() => setCurtain(false), 350)
        }),
      )
    }, 850)
  }, [])

  const begin = useCallback(() => {
    if (begun || curtain) return
    startMusic() // runs inside her tap, so browsers allow the sound; plays (and loops) for the whole journey
    goToJourney(() => setBegun(true))
  }, [begun, curtain, goToJourney, startMusic])

  const replay = useCallback(() => {
    if (!curtain) goToJourney(() => setRun((r) => r + 1))
  }, [curtain, goToJourney])

  return (
    <>
      <Atmosphere />
      <div className="relative z-10 overflow-x-clip">
        <BirthdayReveal onBegin={begin} cinematic={cinematic} />
        <div ref={journeyRef}>{begun && <Journey key={run} onReplay={replay} />}</div>
      </div>

      <AnimatePresence>
        {curtain && (
          <motion.div key="curtain" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: 'easeInOut' }} className="fixed inset-0 z-[105] grid place-items-center bg-midnight-950">
            <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 0.9 }} transition={{ duration: 0.9, delay: 0.1 }} className="block h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_30px_10px_rgba(255,158,196,.55)]" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
