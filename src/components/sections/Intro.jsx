import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { HiddenStar } from '../Secrets'
import { intro } from '../../data/content'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]

/** Section 1 – a quiet, slow opening line. */
export default function Intro() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.45 })
  const base = 0.9

  return (
    <section ref={ref} id="intro" data-chapter="intro" data-label="The beginning" className="relative grid min-h-[100dvh] place-items-center px-6 py-28">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_50%,rgba(255,158,196,0.07),transparent_70%)]" />

      <div className="relative mx-auto max-w-4xl text-center">
        {intro.lines.map((line, i) => {
          const big = line.style === 'big'
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 26, filter: 'blur(12px)' }}
              animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
              transition={{ duration: 2.4, delay: base + i * 2.6, ease: EASE }}
              className={big ? 'mt-7 sm:mt-10' : ''}
            >
              <p className={big ? 'text-gold-gradient text-balance font-display text-[clamp(2.7rem,8.4vw,5.75rem)] italic leading-[1.04]' : 'text-balance font-display text-[clamp(1.7rem,5vw,3.2rem)] font-normal leading-snug text-cream/90'}>
                {fill(line.text)}
              </p>
            </motion.div>
          )
        })}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : undefined} transition={{ duration: 1.5, delay: base + intro.lines.length * 2.6 + 0.6 }} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-1 text-cream/45" aria-hidden>
        <span className="text-[0.6rem] uppercase tracking-[0.45em]">scroll</span>
        <ChevronDown size={18} className="animate-bob" />
      </motion.div>

      <HiddenStar id="intro" className="right-[10%] top-[16%]" />
    </section>
  )
}
