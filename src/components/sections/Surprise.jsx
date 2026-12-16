import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import Particles from '../Particles'
import { PhotoImg } from './Frames'
import { surprise } from '../../data/content'
import { burst, celebrate, hearts } from '../../lib/confetti'
import { fileExists } from '../../lib/media'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]

/** The gift box: ribbon, bow and a lid that pops off. */
function GiftBox({ opened, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={opened}
      aria-label="Open the gift box"
      data-cursor="Open"
      whileHover={opened ? undefined : { scale: 1.04 }}
      whileTap={opened ? undefined : { scale: 0.97 }}
      animate={opened ? { scale: 1 } : { rotate: [0, 0, -2.5, 2.5, -2, 0, 0], y: [0, 0, -5, 0, -3, 0, 0] }}
      transition={opened ? { duration: 0.4 } : { duration: 3.2, repeat: Infinity, repeatDelay: 1.4 }}
      className="relative block h-[15rem] w-[15rem] sm:h-[18rem] sm:w-[18rem]"
    >
      <span aria-hidden className="absolute -inset-20 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,158,196,.26), rgba(255,130,185,.1) 40%, transparent 66%)' }} />

      {/* beam of light from inside */}
      <motion.span aria-hidden initial={false} animate={opened ? { scaleY: [0, 1.15, 1], opacity: [0, 0.95, 0.5] } : { scaleY: 0, opacity: 0 }} transition={{ duration: 1.3, ease: 'easeOut' }} className="absolute bottom-[54%] left-[10%] right-[10%] h-[140%] origin-bottom" style={{ background: 'linear-gradient(to top, rgba(255,240,248,.95), rgba(255,240,248,.25) 55%, transparent)', clipPath: 'polygon(14% 100%, 86% 100%, 100% 0, 0 0)' }} />

      {/* body */}
      <span aria-hidden className="absolute bottom-0 left-[6%] right-[6%] h-[58%] rounded-b-[6px] shadow-[0_34px_50px_-20px_rgba(0,0,0,.75)]" style={{ background: 'linear-gradient(160deg,#ff8fbd 0%,#e5558f 55%,#b83a6e 100%)' }}>
        <span className="absolute inset-0 rounded-b-[6px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.14),inset_0_-30px_40px_-24px_rgba(0,0,0,.35)]" />
        <span className="absolute inset-y-0 left-1/2 w-[15%] -translate-x-1/2" style={{ background: 'linear-gradient(90deg,#e8709f,#ffe3ee 50%,#e8709f)' }} />
      </span>

      {/* dark inside, visible once the lid is off */}
      <span aria-hidden className="absolute bottom-[55%] left-[8%] right-[8%] h-[5%] bg-[#7a1f4a]" />

      {/* lid + bow */}
      <motion.span
        aria-hidden
        initial={false}
        animate={opened ? { y: '-190%', x: '26%', rotate: -22, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.95, ease: [0.3, 1.35, 0.5, 1] }}
        className="absolute bottom-[53%] left-0 right-0 z-10 h-[21%] rounded-[5px] shadow-[0_10px_18px_-8px_rgba(0,0,0,.5)]"
        style={{ background: 'linear-gradient(160deg,#ff9fc7 0%,#ee6aa0 60%,#c24478 100%)', transformOrigin: '10% 100%' }}
      >
        <span className="absolute inset-0 rounded-[5px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)]" />
        <span className="absolute inset-y-0 left-1/2 w-[15%] -translate-x-1/2" style={{ background: 'linear-gradient(90deg,#e8709f,#ffe3ee 50%,#e8709f)' }} />
        <span className="absolute -top-[46%] left-1/2 h-[90%] w-[34%] -translate-x-[96%] -rotate-[24deg] rounded-[100%_100%_100%_20%] border-[6px] border-[#fff0f6]" />
        <span className="absolute -top-[46%] left-1/2 h-[90%] w-[34%] -translate-x-[4%] rotate-[24deg] rounded-[100%_100%_20%_100%] border-[6px] border-[#fff0f6]" />
        <span className="absolute -top-[22%] left-1/2 h-[34%] w-[11%] -translate-x-1/2 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 35% 30%,#fff0f6,#e8709f)' }} />
      </motion.span>
    </motion.button>
  )
}

/** The little polaroid-style card that comes out of the box. */
function RevealCard({ data }) {
  const hasPhoto = data.photo && fileExists(data.photo)
  return (
    <div className="paper relative w-[min(84vw,21rem)] rounded-[3px] p-3 pb-7 text-center shadow-lift">
      <span aria-hidden className="tape absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2" />
      {hasPhoto && (
        <div className="relative overflow-hidden bg-black">
          <PhotoImg photo={{ src: data.photo, alt: data.title }} />
          <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_0_30px_rgba(0,0,0,.3)]" />
        </div>
      )}
      <p className={`${hasPhoto ? 'mt-5' : 'mt-8'} text-[0.6rem] uppercase tracking-[0.35em] text-[#b24a7a]`}>{fill(data.eyebrow)}</p>
      <h3 className="mt-2 px-3 font-display text-[1.65rem] font-medium italic leading-tight text-ink">{fill(data.title)}</h3>
      <p className="mt-2 px-4 font-hand text-[1.5rem] leading-snug text-ink/80">{fill(data.message)}</p>
    </div>
  )
}

/** Section 5 – a gift box to open, and one more hidden memory. */
export default function Surprise() {
  const [stage, setStage] = useState('closed') // closed → opening → revealed
  const [second, setSecond] = useState(false)
  const boxRef = useRef(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const origin = () => {
    const r = boxRef.current?.getBoundingClientRect()
    return r ? { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height * 0.4) / window.innerHeight } : { x: 0.5, y: 0.5 }
  }

  const open = () => {
    if (stage !== 'closed') return
    setStage('opening')
    const o = origin()
    timers.current.push(setTimeout(() => burst(o, { particleCount: 110, spread: 90 }), 350))
    timers.current.push(setTimeout(() => hearts(o), 650))
    timers.current.push(setTimeout(() => setStage('revealed'), 2000))
  }

  const another = () => {
    setSecond(true)
    celebrate()
    timers.current.push(setTimeout(() => hearts({ x: 0.5, y: 0.55 }), 500))
  }

  const showCard = stage !== 'closed'

  return (
    <section id="surprise" data-chapter="surprise" data-label="A surprise" className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 py-28">
      {stage === 'revealed' && (
        <>
          <Particles kind="heart" count={7} size={[10, 16]} opacity={[0.25, 0.55]} travel="100vh" />
          <Particles kind="ember" count={12} travel="100vh" />
        </>
      )}

      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.4, ease: EASE }} className="relative z-10 mb-12 text-center">
        <p className="eyebrow">{fill(surprise.eyebrow)}</p>
        <h2 className="mt-5 text-balance font-display text-[clamp(2.2rem,6.5vw,4.2rem)] italic leading-[1.1] text-cream">{fill(surprise.title)}</h2>
      </motion.div>

      <div className="relative z-10 grid place-items-center">
        {/* the box (and, for a moment, the card rising out of it) share one cell */}
        <div ref={boxRef} className="[grid-area:1/1]">
          <AnimatePresence>
            {stage !== 'revealed' && (
              <motion.div key="box" exit={{ opacity: 0, y: 50, scale: 0.9 }} transition={{ duration: 0.8, ease: EASE }} className="flex flex-col items-center">
                <GiftBox opened={showCard} onOpen={open} />
                <AnimatePresence>
                  {stage === 'closed' && (
                    <motion.p exit={{ opacity: 0 }} className="mt-8 flex items-center gap-2 font-hand text-2xl text-gold/90 animate-bob">
                      <Gift size={18} aria-hidden /> {fill(surprise.hint)}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="z-10 [grid-area:1/1]" style={{ perspective: 1200 }}>
          <AnimatePresence mode="wait">
            {showCard && !second && (
              <motion.div key="first" initial={{ opacity: 0, y: 90, scale: 0.55, rotate: -7 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: -1.5 }} exit={{ opacity: 0, rotateY: 90 }} transition={{ duration: 1.1, delay: stage === 'opening' ? 0.75 : 0, ease: EASE }}>
                <RevealCard data={surprise.reveal} />
              </motion.div>
            )}
            {second && (
              <motion.div key="second" initial={{ opacity: 0, rotateY: -90, scale: 0.95 }} animate={{ opacity: 1, rotateY: 0, scale: 1, rotate: 1.2 }} transition={{ duration: 0.9, ease: EASE }}>
                <RevealCard data={surprise.extra} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative z-10 mt-12 h-14">
        <AnimatePresence>
          {stage === 'revealed' && !second && (
            <motion.button type="button" onClick={another} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.9, delay: 0.8, ease: EASE }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="glass flex items-center gap-3 rounded-full border-gold/40 px-7 py-3.5 font-display text-xl italic text-cream shadow-glow">
              <Sparkles size={16} className="text-gold" aria-hidden /> {fill(surprise.lastButton)}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
