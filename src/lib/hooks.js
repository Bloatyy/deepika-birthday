import { useEffect, useState } from 'react'

/** matchMedia as a hook. */
export function useMedia(query, initial = false) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? initial : window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

/** True on devices with a real hover-capable mouse (not touch screens). */
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')

// Several things can lock the page scroll at once (reveal screen, lightbox…) – count them.
let locks = 0
const root = () => document.documentElement
export function lockScroll() {
  if (++locks === 1) root().classList.add('locked')
}
export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) root().classList.remove('locked')
}
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined
    lockScroll()
    return unlockScroll
  }, [active])
}

/** Instant (non-animated) scroll even though <html> has smooth scrolling enabled. */
export function jumpTo(top) {
  window.scrollTo({ top, left: 0, behavior: 'instant' })
}

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
