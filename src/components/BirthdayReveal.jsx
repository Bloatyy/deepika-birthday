import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import Particles from './Particles'
import { birthday, countdown, site } from '../data/content'
import { celebrate, rain } from '../lib/confetti'
import { fill } from '../lib/text'
import { formatTargetDate, parseTarget } from '../lib/time'

const EASE = [0.22, 1, 0.36, 1]

const Sparkle = ({ className = '', size = 18, delay = 0 }) => (
  <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={`absolute animate-twinkle fill-gold-200 ${className}`} style={{ animationDelay: `${delay}s` }}>
    <path d="M12 0C12 7 17 12 24 12 17 12 12 17 12 24 12 17 7 12 0 12 7 12 12 7 12 0Z" />
  </svg>
)

/** "Happy Birthday!" – letters rise out of a blur, one after another. */
function Headline({ text, start }) {
  let n = 0
  return (
    <h1 aria-label={text} className="font-display text-[clamp(3.3rem,14vw,9.5rem)] font-medium italic leading-[0.98] text-cream [text-shadow:0_0_70px_rgba(255,158,196,.4)]">
      {text.split(' ').map((word, wi, arr) => (
        <span key={wi} aria-hidden className="inline-block whitespace-nowrap">
          {[...word].map((ch) => {
            const i = n++
            return (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ opacity: 0, y: '0.4em', filter: 'blur(14px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.1, delay: start + i * 0.075, ease: EASE }}
              >
                {ch}
              </motion.span>
            )
          })}
          {wi < arr.length - 1 ? ' ' : ''}
        </span>
      ))}
    </h1>
  )
}

/** Phase 2 – the full-screen birthday reveal. */
export default function BirthdayReveal({ onBegin, cinematic }) {
  // If the page was open as midnight struck, the golden bloom is still fading – start a touch later.
  const d = cinematic ? 1.4 : 0.35
  const dateLabel = formatTargetDate(parseTarget(countdown.target), countdown.displayTimeZone)

  useEffect(() => {
    const a = setTimeout(celebrate, (d + 0.8) * 1000)
    const b = setTimeout(() => rain(4200), (d + 2.4) * 1000)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [d])

  return (
    <section id="reveal" className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      {/* atmospheric light */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_100%,rgba(255,130,185,0.22),transparent_70%),radial-gradient(70%_50%_at_50%_30%,rgba(255,158,196,0.14),transparent_70%)]" />
      <Particles kind="heart" count={8} size={[10, 17]} opacity={[0.22, 0.5]} />
      <Particles kind="ember" count={14} />

      <div className="relative z-10 flex flex-col items-center">
        <motion.p initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.45em' }} transition={{ duration: 2.2, delay: d, ease: EASE }} className="eyebrow mb-8">
          {dateLabel}
        </motion.p>

        <div className="relative">
          <Sparkle className="-left-6 -top-5" size={20} delay={0.2} />
          <Sparkle className="-right-4 top-2" size={14} delay={1.1} />
          <Sparkle className="-bottom-2 left-[18%]" size={12} delay={0.7} />
          <Sparkle className="-right-10 bottom-[12%] hidden sm:block" size={18} delay={1.6} />
          <Headline text={birthday.headline} start={d + 0.3} />
        </div>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.6, delay: d + 1.8, ease: EASE }} className="mt-6 sm:mt-8">
          <p className="text-gold-gradient is-shimmering max-w-[90vw] break-words font-display text-[clamp(2.1rem,8vw,5.2rem)] italic leading-tight">{fill(site.herName)}</p>
        </motion.div>

        {birthday.nickname && (
          <motion.p initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: d + 2.4, ease: EASE }} className="mt-3 font-hand text-[clamp(1.5rem,4.5vw,2.3rem)] text-blush">
            {fill(birthday.nickname)}
          </motion.p>
        )}

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: d + 2.8 }} className="mt-6 max-w-md font-sans text-base font-light leading-relaxed tracking-wide text-cream/70 sm:text-lg">
          {fill(birthday.message)}
        </motion.p>

        <motion.button
          type="button"
          onClick={onBegin}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: d + 3.6, ease: EASE }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="glass group relative mt-12 overflow-hidden rounded-full border-gold/40 px-7 py-4 shadow-glow sm:px-10 sm:py-5"
        >
          <motion.span aria-hidden className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent" animate={{ x: ['0%', '480%'] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }} />
          <span className="relative z-10 flex items-center gap-3 font-display text-lg italic text-cream sm:text-2xl">
            {birthday.button}
            <ArrowDown size={18} className="shrink-0 text-gold transition-transform group-hover:translate-y-0.5" aria-hidden />
          </span>
        </motion.button>
      </div>
    </section>
  )
}
