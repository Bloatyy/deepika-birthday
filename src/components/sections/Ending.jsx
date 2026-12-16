import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import Particles from '../Particles'
import { HiddenStar } from '../Secrets'
import { ending } from '../../data/content'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]

/** The final screen: one line, a slow rise of light, and a way to start over. */
export default function Ending({ onReplay }) {
  const words = fill(ending.line).split(' ')
  return (
    <section id="ending" data-chapter="ending" data-label="Another beginning" className="relative grid min-h-[100dvh] place-items-center overflow-hidden px-6 py-32 text-center">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_100%,rgba(255,158,196,0.16),transparent_70%),radial-gradient(50%_40%_at_50%_40%,rgba(255,130,185,0.07),transparent_70%)]" />
      <Particles kind="ember" count={24} travel="105vh" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <h2 className="font-display text-[clamp(2.6rem,9vw,6.2rem)] font-normal italic leading-[1.08] text-cream">
          {words.map((w, i) => {
            const last = i === words.length - 1
            return (
              <motion.span key={i} initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.6, delay: i * 0.32, ease: EASE }} className={`inline-block ${last ? 'text-gold [text-shadow:0_0_50px_rgba(255,158,196,.5)]' : ''}`}>
                {w}
                {i < words.length - 1 ? ' ' : ''}
              </motion.span>
            )
          })}
        </h2>

        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 2, delay: words.length * 0.32 + 0.8 }} className="mt-10 font-hand text-[clamp(1.7rem,4vw,2.4rem)] text-blush">
          {fill(ending.sub)}
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: words.length * 0.32 + 1.8, ease: EASE }} className="mt-16 flex flex-col items-center gap-10">
          <button type="button" onClick={onReplay} className="glass group flex items-center gap-3 rounded-full border-gold/40 px-7 py-3.5 font-display text-xl italic text-cream transition-shadow hover:shadow-glow">
            <RotateCcw size={16} className="text-gold transition-transform duration-700 group-hover:-rotate-180" aria-hidden />
            {ending.replay}
          </button>
          <p className="text-[0.62rem] uppercase tracking-[0.4em] text-cream/30">{fill(ending.credit)}</p>
        </motion.div>
      </div>

      <HiddenStar id="ending" kind="heart" className="bottom-[9%] right-[9%]" />
    </section>
  )
}
