import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Envelope from '../Envelope'
import { HiddenStar } from '../Secrets'
import { littleThings } from '../../data/content'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]
const TONES = ['cream', 'blush', 'gold']
const TILT = [-2.6, 1.8, -1.4, 2.4]

/** One group: a row of envelopes and a single reading card under them. */
function Group({ group, groupIndex }) {
  const [openIdx, setOpenIdx] = useState(null)
  const item = openIdx === null ? null : group.items[openIdx]
  const count = group.items.length

  return (
    <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.1, ease: EASE }} className="mx-auto w-full max-w-4xl">
      <h3 className="text-center font-display text-[clamp(1.7rem,4.4vw,2.5rem)] italic text-cream/95">{fill(group.title)}</h3>
      <div className="mx-auto mt-3 h-px w-10 bg-gold/50" />

      <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3 sm:gap-x-10">
        {group.items.map((it, i) => {
          const orphan = count % 2 === 1 && i === count - 1 // keeps the last one centred on a 2-column phone
          return (
            <div key={it.label} className={orphan ? 'col-span-2 mx-auto w-[calc(50%-0.6rem)] sm:col-span-1 sm:w-full' : ''} style={{ transform: `rotate(${TILT[(i + groupIndex) % TILT.length]}deg)` }}>
              <Envelope tone={TONES[(i + groupIndex) % TONES.length]} seal={i % 2 ? 'star' : 'heart'} label={fill(it.label)} open={openIdx === i} onClick={() => setOpenIdx(openIdx === i ? null : i)} ariaLabel={`${openIdx === i ? 'Close' : 'Open'} the note: ${it.label}`} />
            </div>
          )
        })}
      </div>

      <div className="mx-auto mt-8 min-h-[10.5rem] max-w-xl" aria-live="polite">
        <AnimatePresence mode="wait">
          {item ? (
            <motion.div key={item.label} initial={{ opacity: 0, y: 22, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -0.6 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EASE }} className="paper relative rounded-[3px] px-7 py-6 shadow-polaroid sm:px-9 sm:py-7">
              <span aria-hidden className="tape absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2" />
              <p className="font-hand text-[1.7rem] leading-none text-[#b24a7a]">{fill(item.label)}</p>
              <p className="mt-3 font-display text-[1.3rem] font-medium leading-snug text-ink sm:text-[1.45rem]">{fill(item.message)}</p>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid min-h-[10.5rem] place-items-center rounded-[3px] border border-dashed border-white/15 px-6 text-center">
              <p className="font-display text-lg italic text-cream/35">pick an envelope ✦</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

/** Section 4 – small personal details, hidden in little envelopes. */
export default function LittleThings() {
  return (
    <section id="little-things" data-chapter="little-things" data-label="Little things" className="relative px-5 py-28 sm:py-40">
      <div className="mx-auto mb-20 max-w-2xl text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.5, ease: EASE }}>
          <p className="eyebrow">{fill(littleThings.eyebrow)}</p>
          <h2 className="mt-6 text-balance font-display text-[clamp(2.4rem,7vw,4.8rem)] italic leading-[1.08] text-cream">{fill(littleThings.title)}</h2>
          <p className="mt-5 font-sans font-light tracking-wide text-cream/55">{fill(littleThings.subtitle)}</p>
        </motion.div>
      </div>

      <div className="flex flex-col gap-24 sm:gap-32">
        {littleThings.groups.map((g, i) => (
          <Group key={g.title} group={g} groupIndex={i} />
        ))}
      </div>

      <HiddenStar id="things" className="right-[8%] top-[10%]" />
    </section>
  )
}
