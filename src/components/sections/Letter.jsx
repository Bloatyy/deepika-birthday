import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import Envelope from '../Envelope'
import Particles from '../Particles'
import { letter } from '../../data/content'
import { hearts } from '../../lib/confetti'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]
const PARA_GAP = 1.15 // seconds between paragraphs appearing

/** Handwriting that "writes itself" from left to right. */
function Written({ children, delay = 0, className = '' }) {
  return (
    <motion.p initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 -2% 0 0)' }} transition={{ duration: 1.5, delay, ease: 'easeInOut' }} className={`font-hand ${className}`}>
      {children}
    </motion.p>
  )
}

/** Section 6 – the envelope, and the letter inside it. */
export default function Letter() {
  const [stage, setStage] = useState('closed') // closed → opening → open
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const open = () => {
    if (stage !== 'closed') return
    setStage('opening')
    timers.current.push(setTimeout(() => setStage('open'), 1900))
  }

  // sign-off timings follow the paragraphs
  const n = letter.paragraphs.length
  const t0 = 0.9
  const tSign = t0 + n * PARA_GAP + 0.3

  useEffect(() => {
    if (stage !== 'open') return undefined
    const id = setTimeout(() => hearts({ x: 0.5, y: 0.7 }), (tSign + 1.6) * 1000)
    return () => clearTimeout(id)
  }, [stage, tSign])

  return (
    <section id="letter" data-chapter="letter" data-label="The letter" className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-28">
      {/* warm candle-light */}
      <div aria-hidden className="absolute inset-0 animate-flicker bg-[radial-gradient(60%_50%_at_50%_52%,rgba(255,170,205,0.13),transparent_70%)]" />
      {stage === 'open' && (
        <>
          <Particles kind="ember" count={18} travel="100vh" />
          <Particles kind="heart" count={6} size={[9, 14]} opacity={[0.2, 0.45]} travel="100vh" />
        </>
      )}

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div key="envelope" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} exit={{ opacity: 0, y: 70, scale: 0.94 }} transition={{ duration: 1.3, ease: EASE }} className="relative z-10 w-[min(88vw,30rem)]">
            <Envelope
              open={stage === 'opening'}
              onClick={open}
              tone="cream"
              seal="heart"
              label={fill(letter.envelopeLabel)}
              ariaLabel="Open the letter"
              disabled={stage !== 'closed'}
            >
              <span className="block space-y-[7%] px-[9%] pt-[10%]">
                {[92, 78, 86, 54].map((w) => (
                  <span key={w} className="block h-[2px] rounded-full bg-black/10" style={{ width: `${w}%` }} />
                ))}
              </span>
            </Envelope>
            <motion.p animate={stage === 'closed' ? { opacity: [0.45, 1, 0.45] } : { opacity: 0 }} transition={{ duration: 2.6, repeat: stage === 'closed' ? Infinity : 0 }} className="mt-9 text-center font-hand text-2xl text-gold/90">
              {fill(letter.hint)}
            </motion.p>
          </motion.div>
        ) : (
          <motion.article
            key="letter"
            initial={{ opacity: 0, y: 90, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="paper relative z-10 w-[min(94vw,40rem)] rounded-[3px] px-7 py-12 shadow-lift sm:px-16 sm:py-16"
          >
            {/* soft folds + warm light on the paper */}
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent" />
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[3px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,225,240,.45),transparent_60%)]" />
            <span aria-hidden className="pointer-events-none absolute -inset-24 -z-10 animate-flicker rounded-full bg-[radial-gradient(closest-side,rgba(255,170,205,.3),transparent)]" />

            <Written delay={0.3} className="text-[2.6rem] leading-none text-[#a8346a] sm:text-[3.2rem]">
              {fill(letter.greeting)}
            </Written>

            <div className="mt-8 space-y-6 sm:mt-10">
              {letter.paragraphs.map((p, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 1.3, delay: t0 + i * PARA_GAP, ease: EASE }} className="font-display text-[1.3rem] font-medium leading-[1.65] text-ink sm:text-[1.55rem]">
                  {fill(p)}
                </motion.p>
              ))}
            </div>

            <div className="mt-10 flex items-end justify-between gap-4 sm:mt-12">
              <div>
                <Written delay={tSign} className="text-[2rem] leading-tight text-ink/80 sm:text-[2.4rem]">
                  {fill(letter.signOff)}
                </Written>
                <Written delay={tSign + 1} className="mt-1 text-[2.8rem] leading-none text-[#a8346a] sm:text-[3.6rem]">
                  {fill(letter.signature)}
                </Written>
              </div>
              <motion.span initial={{ opacity: 0, scale: 1.8, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} transition={{ duration: 0.6, delay: tSign + 2.3, ease: EASE }} aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-white/90 shadow-[0_3px_8px_rgba(0,0,0,.3),inset_0_1px_0_rgba(255,255,255,.35)]" style={{ background: 'radial-gradient(circle at 35% 30%, #ffa8cb, #d94f86)' }}>
                <Heart size={22} fill="currentColor" strokeWidth={0} />
              </motion.span>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  )
}
