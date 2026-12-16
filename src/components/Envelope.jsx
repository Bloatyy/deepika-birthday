import { motion } from 'framer-motion'
import { Heart, Star } from 'lucide-react'

const EASE = [0.22, 1, 0.36, 1]

const TONES = {
  cream: { back: '#f4b6cf', front: '#fddbe8', flapOut: '#ffe9f2', flapIn: '#ec9bbd', ink: '#6b2a4a', seal: ['#ffa8cb', '#d94f86'] },
  blush: { back: '#f59cc0', front: '#ffcfe0', flapOut: '#ffe0ec', flapIn: '#f08ab4', ink: '#6b1e45', seal: ['#fff0f6', '#d9578a'] },
  gold: { back: '#f6b79a', front: '#ffe1cf', flapOut: '#ffeadc', flapIn: '#eea383', ink: '#7a3b2a', seal: ['#ffa8cb', '#d94f86'] },
}

/**
 * A paper envelope whose flap folds back and whose note slides out.
 * Used small (little things) and large (the final letter).
 * Layout: the root reserves space above the body so the open flap never overlaps other content.
 */
export default function Envelope({ open, onClick, label, tone = 'cream', seal = 'heart', ariaLabel, className = '', children, disabled }) {
  const t = TONES[tone]
  const Seal = seal === 'star' ? Star : Heart
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-expanded={open} aria-label={ariaLabel} data-cursor="" className={`group relative block w-full pt-[38%] text-left ${className}`}>
      <motion.span whileHover={open ? undefined : { y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }} className="relative block aspect-[3/2] w-full">
        {/* back panel */}
        <span aria-hidden className="absolute inset-0 rounded-[5px] shadow-polaroid" style={{ background: t.back }} />

        {/* the note that slides out */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ y: open ? '-52%' : '0%' }}
          transition={{ duration: 0.8, delay: open ? 0.3 : 0, ease: EASE }}
          className="paper absolute inset-x-[7%] bottom-[9%] top-[9%] z-10 overflow-hidden rounded-[2px] shadow-md"
        >
          {children ?? (
            <span className="block space-y-[9%] px-[10%] pt-[12%]">
              {[88, 64, 76].map((w) => (
                <span key={w} className="block h-[2px] rounded-full bg-black/10" style={{ width: `${w}%` }} />
              ))}
            </span>
          )}
        </motion.span>

        {/* front pocket (V-shaped) */}
        <span aria-hidden className="absolute inset-0 z-20 rounded-[5px]" style={{ background: `linear-gradient(180deg, ${t.front}, ${t.front}ee)`, clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.04)' }} />

        {/* flap */}
        <motion.span
          aria-hidden
          initial={false}
          animate={{ scaleY: open ? -1 : 1, backgroundColor: open ? t.flapIn : t.flapOut }}
          transition={{ duration: 0.6, ease: EASE, backgroundColor: { duration: 0.01, delay: 0.28 } }}
          className="absolute inset-x-0 top-0 h-[54%] origin-top"
          style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)', zIndex: open ? 5 : 30 }}
        />

        {/* wax seal */}
        <motion.span aria-hidden initial={false} animate={{ scale: open ? 0 : 1, opacity: open ? 0 : 1 }} transition={{ duration: 0.3 }} className="absolute left-1/2 top-[54%] z-40 grid aspect-square w-[13%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white/90 shadow-[0_3px_8px_rgba(0,0,0,.35),inset_0_1px_0_rgba(255,255,255,.35)]" style={{ background: `radial-gradient(circle at 35% 30%, ${t.seal[0]}, ${t.seal[1]})` }}>
          <Seal size="52%" fill="currentColor" strokeWidth={0} />
        </motion.span>

        {/* label on the pocket */}
        {label && (
          <span className="absolute inset-x-[6%] bottom-[6%] z-30 text-center font-hand leading-none" style={{ color: t.ink, fontSize: 'clamp(1.05rem, 2.5vw, 1.45rem)' }}>
            {label}
          </span>
        )}
      </motion.span>
    </button>
  )
}
