import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import Starfield from './Starfield'
import Particles from './Particles'
import { countdown } from '../data/content'
import { clamp } from '../lib/hooks'
import { formatTargetDate, pad, splitDuration } from '../lib/time'

const FINAL_SECONDS = 10
const EASE = [0.22, 1, 0.36, 1]

/** One rolling digit – the old number slides away, the new one rises in. */
function Digit({ value }) {
  return (
    <span className="relative inline-block h-[1.05em] w-[0.6em] overflow-hidden text-center align-top">
      <AnimatePresence initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-65%', opacity: 0, filter: 'blur(6px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '65%', opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.6, ease: EASE }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Unit({ value, label, short, accent }) {
  const text = pad(value)
  return (
    <div className="flex flex-col items-center">
      <div
        aria-hidden
        className={`font-display text-[clamp(2.5rem,12vw,7.25rem)] font-medium leading-none [font-variant-numeric:lining-nums_tabular-nums] ${accent ? 'text-gold' : 'text-cream'} [filter:drop-shadow(0_0_22px_rgba(255,158,196,.32))]`}
      >
        {[...text].map((ch, i) => (
          <Digit key={i} value={ch} />
        ))}
      </div>
      <span className="mt-3 text-[0.56rem] uppercase tracking-[0.3em] text-gold/70 sm:text-[0.68rem] sm:tracking-[0.42em]">
        <span className="sm:hidden">{short}</span>
        <span className="hidden sm:inline">{label}</span>
      </span>
    </div>
  )
}

const Divider = () => (
  <span aria-hidden className="mt-[0.2rem] h-[clamp(2.2rem,8.5vw,5rem)] w-px bg-gradient-to-b from-transparent via-gold/35 to-transparent" />
)

/** The last ten seconds: one big number, a ring that draws itself each second. */
function FinalTen({ n }) {
  return (
    <motion.div
      key="final"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(14px)' }}
      transition={{ duration: 0.9, ease: EASE }}
      className="flex flex-col items-center"
    >
      <p className="mb-8 font-display text-[clamp(1.4rem,4vw,2.2rem)] italic text-cream/85">{countdown.finalHeading}</p>
      <div className="relative grid h-[min(64vw,22rem)] w-[min(64vw,22rem)] place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
          <defs>
            <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd1e3" />
              <stop offset="1" stopColor="#e8709f" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.09)" strokeWidth=".5" />
          <motion.circle key={n} cx="50" cy="50" r="46" fill="none" stroke="url(#ringGold)" strokeWidth=".9" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: 'linear' }} />
        </svg>
        <motion.span key={`pulse-${n}`} aria-hidden initial={{ scale: 0.82, opacity: 0.5 }} animate={{ scale: 1.35, opacity: 0 }} transition={{ duration: 1, ease: 'easeOut' }} className="absolute inset-[6%] rounded-full border border-gold/60" />
        <AnimatePresence mode="popLayout">
          <motion.span
            key={n}
            initial={{ scale: 0.55, opacity: 0, filter: 'blur(16px)' }}
            animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
            exit={{ scale: 1.5, opacity: 0, filter: 'blur(16px)' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="font-display text-[clamp(6rem,30vw,12.5rem)] font-medium leading-none text-cream [font-variant-numeric:lining-nums] [text-shadow:0_0_70px_rgba(255,158,196,.55)]"
          >
            {n}
          </motion.span>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

/**
 * Phase 1 – the midnight countdown.
 * `getNow()` returns the corrected current time; `onZero()` fires exactly once when it reaches the target.
 */
export default function CountdownPage({ target, getNow, onZero }) {
  const [now, setNow] = useState(() => getNow())
  const zeroed = useRef(false)
  const onZeroRef = useRef(onZero)
  onZeroRef.current = onZero

  useEffect(() => {
    let id
    const tick = () => {
      const n = getNow()
      setNow(n)
      if (n >= target) {
        if (!zeroed.current) {
          zeroed.current = true
          onZeroRef.current()
        }
        return
      }
      // wake up just after the displayed second changes
      id = setTimeout(tick, ((target - n) % 1000 || 1000) + 18)
    }
    tick()
    const onVisible = () => {
      if (!document.hidden) {
        clearTimeout(id)
        tick()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [target, getNow])

  const remaining = target - now
  const t = splitDuration(remaining)
  const final = t.totalSeconds > 0 && t.totalSeconds <= FINAL_SECONDS
  const urgency = clamp(1 - remaining / (5 * 60 * 1000), 0, 1) // 0 → 1 over the last five minutes
  const lastMinute = t.totalSeconds <= 60
  const dateLabel = countdown.showDate ? formatTargetDate(target, countdown.displayTimeZone) : ''

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-5 py-16 text-center">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_0%,#86275f_0%,#46102f_46%,#260918_100%)]" />
      <Starfield boost={urgency} dust={22} />
      <motion.div
        aria-hidden
        animate={{ opacity: 0.35 + urgency * 0.55, scale: 1 + urgency * 0.25 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,rgba(255,158,196,0.16),rgba(255,130,185,0.07)_38%,transparent_66%)]"
      />
      <Particles count={9} className="opacity-80" />
      <div aria-hidden className="vignette absolute inset-0" />

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center">
        <AnimatePresence mode="wait">
          {final ? (
            <FinalTen n={t.totalSeconds} />
          ) : (
            <motion.div key="calm" exit={{ opacity: 0, scale: 0.96, filter: 'blur(12px)' }} transition={{ duration: 0.7, ease: EASE }} className="flex w-full flex-col items-center">
              <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: EASE }} className="mb-7 text-gold">
                <Sparkles size={22} strokeWidth={1.4} className="animate-twinkle" aria-hidden />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.8, delay: 0.2, ease: EASE }}
                className="max-w-3xl text-balance font-display text-[clamp(2.1rem,6.6vw,4.8rem)] font-normal italic leading-[1.08] text-cream"
              >
                {countdown.heading}
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.6, delay: 0.9, ease: EASE }}
                className="mt-12 flex items-start justify-center gap-2.5 sm:mt-16 sm:gap-9"
                role="timer"
                aria-label={`${t.days} days, ${t.hours} hours, ${t.minutes} minutes and ${t.seconds} seconds left`}
              >
                <Unit value={t.days} label="days" short="days" />
                <Divider />
                <Unit value={t.hours} label="hours" short="hrs" />
                <Divider />
                <Unit value={t.minutes} label="minutes" short="min" />
                <Divider />
                <Unit value={t.seconds} label="seconds" short="sec" accent />
              </motion.div>

              {/* a thin line that "charges up" during the final minute */}
              <div aria-hidden className="mt-10 h-px w-44 overflow-hidden bg-white/10 sm:w-72">
                <motion.div className="h-full origin-center bg-gradient-to-r from-transparent via-gold to-transparent" animate={{ scaleX: lastMinute ? (60 - t.totalSeconds) / 60 : 0 }} transition={{ duration: 1, ease: 'linear' }} />
              </div>

              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 2 }} className="mt-8 font-sans text-sm font-light tracking-[0.18em] text-cream/60 sm:text-base">
                {countdown.subline}
              </motion.p>
              {dateLabel && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 2.6 }} className="mt-14 text-[0.62rem] uppercase tracking-[0.45em] text-cream/30">
                  Opens at midnight · {dateLabel}
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
