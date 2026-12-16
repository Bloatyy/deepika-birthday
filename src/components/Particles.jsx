import { useEffect, useMemo, useRef } from 'react'
import { useMedia } from '../lib/hooks'

export const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'

/**
 * Slow rising hearts or glowing embers (pure CSS animation).
 * Light on purpose: half as many on phones, and the animation is paused whenever the
 * particles are scrolled out of view, so they never cost anything off-screen.
 */
export default function Particles({ count = 12, kind = 'ember', className = '', travel = '110vh', size = [9, 20], opacity = [0.3, 0.75] }) {
  const small = useMedia('(max-width: 640px)')
  const n = small ? Math.max(3, Math.ceil(count / 2)) : count
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return undefined
    const io = new IntersectionObserver(([e]) => el.classList.toggle('particles-paused', !e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const items = useMemo(
    () =>
      Array.from({ length: n }, () => ({
        left: Math.random() * 100,
        dur: 13 + Math.random() * 14,
        delay: -Math.random() * 22, // negative → already mid-flight on first paint
        dx: (Math.random() - 0.5) * 140,
        size: size[0] + Math.random() * (size[1] - size[0]),
        o: opacity[0] + Math.random() * (opacity[1] - opacity[0]),
        tone: Math.random() > 0.5,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n],
  )

  return (
    <div ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{ left: `${p.left}%`, '--dur': `${p.dur}s`, '--delay': `${p.delay}s`, '--dx': `${p.dx}px`, '--o': p.o, '--travel': travel }}
        >
          {kind === 'heart' ? (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.tone ? '#ffa8cb' : '#ffd0e1'}>
              <path d={HEART_PATH} />
            </svg>
          ) : (
            <span
              className="block rounded-full"
              style={{ width: p.size / 3, height: p.size / 3, background: p.tone ? '#ffd1e3' : '#ff9ec4', boxShadow: '0 0 8px 1px rgba(255,158,196,.5)' }}
            />
          )}
        </span>
      ))}
    </div>
  )
}
