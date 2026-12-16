import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { HiddenStar } from '../Secrets'
import { FRAMES, LANDSCAPE_FRAMES, PORTRAIT_FRAMES } from './Frames'
import Lightbox from './Lightbox'
import { gallery } from '../../data/content'
import { fileExists, ratioOf } from '../../lib/media'
import { fill, roman } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]
const REST = [-2.6, 1.9, -1.3, 2.7, -2, 1.4, -2.9, 2.2] // resting tilt of each photo, in degrees

/** Keep only photos that exist; give every photo a frame, a tilt and a global index. */
function useChapters() {
  return useMemo(() => {
    let g = 0
    return gallery.chapters
      .map((c) => ({
        ...c,
        photos: c.photos.filter((p) => {
          const ok = fileExists(p.src)
          if (!ok && import.meta.env.DEV) console.warn(`[gallery] "${p.src}" was not found in /public – skipped.`)
          return ok
        }),
      }))
      .filter((c) => c.photos.length)
      .map((c) => ({
        ...c,
        photos: c.photos.map((p) => {
          const landscape = (ratioOf(p.src) ?? 0.75) > 1.08
          const pool = landscape ? LANDSCAPE_FRAMES : PORTRAIT_FRAMES
          const frame = FRAMES[p.frame] ? p.frame : pool[g % pool.length]
          return { ...p, landscape, frame, gi: g++ }
        }),
      }))
  }, [])
}

/** The big faint numeral + title that opens each chapter, with a gentle scroll parallax. */
function ChapterTitle({ number, title, subtitle }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [70, -70])
  const opacity = useTransform(scrollYProgress, [0.08, 0.3, 0.72, 0.95], [0, 1, 1, 0])
  return (
    <div ref={ref} className="relative grid min-h-[62dvh] place-items-center overflow-hidden px-6 text-center">
      <motion.span aria-hidden style={{ y }} className="pointer-events-none absolute select-none font-display text-[clamp(11rem,42vw,28rem)] italic leading-none text-gold/[0.06]">
        {roman(number)}
      </motion.span>
      <motion.div style={{ opacity }} className="relative">
        <p className="eyebrow">Chapter {roman(number)}</p>
        <h3 className="mt-5 text-balance font-display text-[clamp(2.5rem,8.5vw,5.4rem)] italic leading-[1.03] text-cream">{fill(title)}</h3>
        <div className="mx-auto my-7 h-px w-16 bg-gold/60" />
        {subtitle && <p className="mx-auto max-w-sm font-sans text-sm font-light leading-relaxed text-cream/60 sm:text-base">{fill(subtitle)}</p>}
      </motion.div>
    </div>
  )
}

/** 3-D hover tilt for mice. Touch screens just scroll normally. */
function Tilt({ children }) {
  const ref = useRef(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 11)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 11)
  }
  const leave = () => {
    rx.set(0)
    ry.set(0)
  }
  return (
    <motion.div ref={ref} onPointerMove={move} onPointerLeave={leave} whileHover={{ y: -8, scale: 1.035 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }} className="group">
      {children}
    </motion.div>
  )
}

function Memory({ photo, order, onOpen, className }) {
  const Frame = FRAMES[photo.frame]
  const rest = REST[photo.gi % REST.length]
  const from = order % 2 === 0 ? -1 : 1
  return (
    <motion.figure
      initial={{ opacity: 0, y: 80, x: from * 24, rotate: rest + from * 5, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, x: 0, rotate: rest, scale: 1 }}
      viewport={{ once: true, amount: 0.2, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 1.2, ease: EASE }}
      className={className}
    >
      <Tilt>
        <button type="button" onClick={() => onOpen(photo.gi)} data-cursor="View" aria-label={`Open photo: ${photo.caption || 'memory'}`} className="block w-full text-left">
          <Frame photo={photo} index={photo.gi} />
        </button>
      </Tilt>
    </motion.figure>
  )
}

/** Lays one chapter's photos out like pages in a scrapbook – staggered, never a grid. */
function Chapter({ chapter, number, onOpen }) {
  // work out which column each photo lands in so the right-hand column can sit lower
  let col = 0
  const placed = chapter.photos.map((p, i) => {
    const alone = i === chapter.photos.length - 1 && col === 0 && !p.landscape
    const spansAll = p.landscape || alone
    const myCol = spansAll ? -1 : col
    col = spansAll ? 0 : 1 - col
    return { p, myCol, spansAll }
  })
  return (
    <div className="relative">
      <ChapterTitle number={number} title={chapter.title} subtitle={chapter.subtitle} />
      <div className="relative mx-auto grid max-w-5xl grid-cols-1 gap-x-14 gap-y-16 px-6 pb-28 pt-6 md:grid-cols-2 md:gap-y-24">
        {placed.map(({ p, myCol, spansAll }, i) => {
          const width = p.landscape ? 'w-[94%] max-w-[40rem]' : 'w-[84%] max-w-[21rem] md:w-full'
          const mobileSide = i % 2 === 0 ? 'justify-self-start' : 'justify-self-end'
          const desktop = spansAll ? 'md:col-span-2 md:justify-self-center' : `md:justify-self-center ${myCol === 1 ? 'md:mt-28' : ''}`
          return <Memory key={p.src} photo={p} order={i} onOpen={onOpen} className={`${width} ${mobileSide} ${desktop}`} />
        })}
      </div>
    </div>
  )
}

/** Section 2 – the photo gallery, organised into chapters. */
export default function Gallery() {
  const chapters = useChapters()
  const [open, setOpen] = useState(null)
  const flat = useMemo(() => chapters.flatMap((c) => c.photos), [chapters])
  if (!chapters.length) return null

  return (
    <section id="memories" data-chapter="memories" data-label="Our memories" className="relative">
      <div className="relative grid min-h-[70dvh] place-items-center px-6 pt-20 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.6, ease: EASE }}>
          <p className="eyebrow">{fill(gallery.eyebrow)}</p>
          <h2 className="mx-auto mt-6 max-w-3xl text-balance font-display text-[clamp(2.4rem,7vw,4.8rem)] italic leading-[1.08] text-cream">{fill(gallery.title)}</h2>
          <div className="mx-auto mt-10 h-24 w-px bg-gradient-to-b from-gold/70 to-transparent" />
        </motion.div>
      </div>

      {chapters.map((c, i) => (
        <Chapter key={c.title} chapter={c} number={i + 1} onOpen={setOpen} />
      ))}

      <HiddenStar id="gallery" kind="heart" className="bottom-[8%] left-[7%]" />

      <AnimatePresence>{open !== null && <Lightbox photos={flat} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
