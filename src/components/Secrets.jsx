import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Star, X } from 'lucide-react'
import { secrets } from '../data/content'
import { fill } from '../lib/text'
import { sparkle } from '../lib/confetti'

const SecretsContext = createContext(null)
const useSecrets = () => useContext(SecretsContext)

/** Keeps track of which hidden stars were found and shows their message. */
export function SecretsProvider({ children }) {
  const found = useRef(new Set())
  const seq = useRef(0)
  const timer = useRef(0)
  const [toast, setToast] = useState(null)
  const [foundIds, setFoundIds] = useState([])

  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    setToast(null)
  }, [])

  const reveal = useCallback((id, origin) => {
    const item = secrets.items.find((s) => s.id === id)
    if (!item) return
    const before = found.current.size
    found.current.add(id)
    const n = found.current.size
    const total = secrets.items.length
    setFoundIds([...found.current])
    sparkle(origin)
    setToast({ key: ++seq.current, text: fill(item.message), n, total, finale: n === total && before < total })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 8000)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])
  const value = useMemo(() => ({ reveal, foundIds }), [reveal, foundIds])

  return (
    <SecretsContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[85] flex justify-center pl-4 pr-[4.75rem] sm:px-4" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.key}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="glass pointer-events-auto relative w-full max-w-md rounded-2xl px-5 py-4 pr-11"
            >
              <div className="mb-1 flex items-center gap-2 text-gold">
                <Star size={12} fill="currentColor" aria-hidden />
                <span className="eyebrow !tracking-[0.3em]">
                  Secret {toast.n} of {toast.total}
                </span>
              </div>
              <p className="font-display text-lg italic leading-snug text-cream">{toast.text}</p>
              {toast.finale && <p className="mt-2 text-sm text-gold/90">{fill(secrets.foundAll)}</p>}
              <button type="button" onClick={dismiss} aria-label="Close message" className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full text-cream/60 transition hover:text-cream">
                <X size={14} aria-hidden />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SecretsContext.Provider>
  )
}

/** A tiny twinkling star (or heart) that hides a message. Position it with `className`. */
export function HiddenStar({ id, kind = 'star', className = '' }) {
  const { reveal, foundIds } = useSecrets()
  const ref = useRef(null)
  const isFound = foundIds.includes(id)
  const Icon = kind === 'heart' ? Heart : Star

  const onClick = () => {
    const r = ref.current.getBoundingClientRect()
    reveal(id, { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight })
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      data-cursor=""
      aria-label="A hidden star. Tap to read its secret."
      className={`group absolute z-20 grid h-11 w-11 place-items-center ${kind === 'heart' ? 'text-blush' : 'text-gold'} ${className}`}
    >
      <Icon
        size={kind === 'heart' ? 13 : 15}
        fill="currentColor"
        strokeWidth={0}
        aria-hidden
        className={`transition-all duration-500 group-hover:scale-150 ${isFound ? 'opacity-30' : 'animate-twinkle drop-shadow-[0_0_6px_rgba(255,158,196,.9)]'}`}
      />
    </button>
  )
}
