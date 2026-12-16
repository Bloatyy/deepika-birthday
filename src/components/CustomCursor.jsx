import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useFinePointer } from '../lib/hooks'

const INTERACTIVE = 'a, button, [role="button"], input, summary, [data-cursor]'

/**
 * A small gold dot with a soft trailing ring – desktop mice only.
 * Touch devices never see it and keep their completely normal behaviour.
 * Add data-cursor="View" to any element to show a label inside the ring on hover.
 */
export default function CustomCursor() {
  const fine = useFinePointer()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.45 })
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.45 })
  const [state, setState] = useState({ visible: false, hover: false, down: false, label: '' })
  const last = useRef(null)

  useEffect(() => {
    if (!fine) return undefined
    const root = document.documentElement
    root.classList.add('has-cursor')

    const pos = { x: -100, y: -100 }
    let frame = 0
    let seen = false

    const apply = (el) => {
      if (el === last.current && seen) return
      last.current = el
      seen = true
      setState((s) => ({ ...s, visible: true, hover: !!el, label: el?.getAttribute('data-cursor') || '' }))
    }
    // What is under the pointer *right now*? Needed because the page moves under a still mouse
    // (scrolling, a lightbox opening…) without any pointermove event.
    const refresh = () => {
      frame = 0
      const el = document.elementFromPoint(pos.x, pos.y)
      apply(el instanceof Element ? el.closest(INTERACTIVE) : null)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(refresh)
    }

    const move = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      pos.x = e.clientX
      pos.y = e.clientY
      x.set(e.clientX)
      y.set(e.clientY)
      apply(e.target instanceof Element ? e.target.closest(INTERACTIVE) : null)
    }
    const down = () => setState((s) => ({ ...s, down: true }))
    const up = () => {
      setState((s) => ({ ...s, down: false }))
      setTimeout(schedule, 60)
      setTimeout(schedule, 900)
    }
    const leave = () => setState((s) => ({ ...s, visible: false }))

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('scroll', schedule, { passive: true })
    root.addEventListener('mouseleave', leave)
    const poll = setInterval(() => seen && last.current && schedule(), 500)
    return () => {
      root.classList.remove('has-cursor')
      cancelAnimationFrame(frame)
      clearInterval(poll)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('scroll', schedule)
      root.removeEventListener('mouseleave', leave)
    }
  }, [fine, x, y])

  if (!fine) return null
  const big = state.hover || !!state.label

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[110]">
      <motion.div style={{ x, y }} className="absolute left-0 top-0">
        <motion.span
          animate={{ opacity: state.visible ? 1 : 0, scale: state.down ? 0.6 : big ? 0.5 : 1 }}
          transition={{ duration: 0.18 }}
          className="absolute -left-[3px] -top-[3px] block h-[6px] w-[6px] rounded-full bg-gold shadow-[0_0_10px_2px_rgba(255,158,196,.7)]"
        />
      </motion.div>
      <motion.div style={{ x: rx, y: ry }} className="absolute left-0 top-0">
        <motion.span
          animate={{
            opacity: state.visible ? 1 : 0,
            scale: state.down ? 0.85 : state.label ? 2.3 : big ? 1.6 : 1,
            backgroundColor: big ? 'rgba(255,158,196,0.14)' : 'rgba(255,158,196,0)',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="absolute -left-[18px] -top-[18px] grid h-9 w-9 place-items-center rounded-full border border-gold/60"
        >
          {state.label && <span className="text-[6px] font-medium uppercase tracking-[0.2em] text-cream">{state.label}</span>}
        </motion.span>
      </motion.div>
    </div>
  )
}
