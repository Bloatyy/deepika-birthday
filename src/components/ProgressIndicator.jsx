import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { clamp } from '../lib/hooks'

const two = (n) => String(n).padStart(2, '0')

/**
 * Shows how far along the journey you are:
 *  • a hairline bar across the top (true scroll progress),
 *  • a rail of evenly spaced chapter dots on larger screens (tap one to jump there),
 *  • a tiny label of the chapter you're in.
 * Chapters are discovered automatically from any <section data-chapter data-label="…">.
 */
export default function ProgressIndicator({ containerRef }) {
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] })
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 })
  const railTarget = useMotionValue(0)
  const rail = useSpring(railTarget, { stiffness: 120, damping: 26, mass: 0.5 })
  const [chapters, setChapters] = useState([])
  const span = useRef(1) // scrollable height, cached (reading scrollHeight on every scroll forces layout)
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(false)

  const measure = useCallback(() => {
    const root = containerRef.current
    if (!root) return
    const rootTop = root.getBoundingClientRect().top
    span.current = Math.max(1, root.scrollHeight - window.innerHeight)
    setChapters(
      [...root.querySelectorAll('[data-chapter]')].map((el) => ({
        id: el.dataset.chapter,
        label: el.dataset.label,
        top: el.getBoundingClientRect().top - rootTop,
      })),
    )
  }, [containerRef])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(containerRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure, containerRef])

  // map scroll position → which chapter we're in + how far through it (even dot spacing)
  const update = useCallback(
    (p) => {
      const root = containerRef.current
      if (!root || !chapters.length) return
      const scrollTop = p * span.current
      const probe = scrollTop + window.innerHeight * 0.5
      let idx = 0
      chapters.forEach((c, i) => {
        if (c.top <= probe) idx = i
      })
      const next = chapters[idx + 1]
      const within = next ? clamp((probe - chapters[idx].top) / (next.top - chapters[idx].top), 0, 1) : 0
      railTarget.set(chapters.length > 1 ? (idx + within) / (chapters.length - 1) : 0)
      setActive((a) => (a === idx ? a : idx))
    },
    [chapters, containerRef, railTarget],
  )

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setVisible(p > 0.003)
    update(p)
  })
  useEffect(() => update(scrollYProgress.get()), [update, scrollYProgress])

  const jump = (c) => {
    const rootTop = containerRef.current.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: rootTop + c.top, behavior: 'smooth' })
  }

  const n = chapters.length
  const current = chapters[active]

  return (
    <>
      {/* hairline bar */}
      <motion.div aria-hidden animate={{ opacity: visible ? 1 : 0 }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-white/5">
        <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-gradient-to-r from-gold-600 via-gold to-gold-200 shadow-[0_0_10px_rgba(255,158,196,.7)]" />
      </motion.div>

      {/* chapter rail (desktop) */}
      <motion.nav aria-label="Journey progress" animate={{ opacity: visible ? 1 : 0 }} className="fixed right-5 top-1/2 z-[60] hidden h-[40vh] -translate-y-1/2 md:block" style={{ pointerEvents: visible ? 'auto' : 'none' }}>
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/10" />
        <motion.div style={{ scaleY: rail }} className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-gold/70" />
        {chapters.map((c, i) => (
          <button key={c.id} type="button" onClick={() => jump(c)} aria-label={`Go to ${c.label}`} aria-current={i === active ? 'true' : undefined} className="group absolute left-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ top: `${n > 1 ? (i / (n - 1)) * 100 : 0}%` }}>
            <span className={`block rounded-full transition-all duration-500 ${i === active ? 'h-2.5 w-2.5 bg-gold shadow-[0_0_12px_3px_rgba(255,158,196,.55)]' : i < active ? 'h-1.5 w-1.5 bg-gold/80' : 'h-1.5 w-1.5 bg-white/30 group-hover:bg-white/60'}`} />
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full bg-midnight-900/85 px-3 py-1 text-[0.65rem] uppercase tracking-[0.25em] text-cream/80 opacity-0 transition-opacity group-hover:opacity-100">{c.label}</span>
          </button>
        ))}
      </motion.nav>

      {/* current chapter label */}
      <div aria-hidden className="pointer-events-none fixed bottom-4 left-4 z-[60]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <AnimatePresence mode="wait">
          {visible && current && (
            <motion.p key={current.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45 }} className="text-[0.62rem] uppercase tracking-[0.35em] text-cream/55">
              <span className="text-gold/80">{two(active + 1)}</span>
              <span className="mx-1.5 text-cream/25">/ {two(n)}</span>
              <span className="ml-2">{current.label}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
