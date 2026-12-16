import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { asset, imageSizeOf } from '../../lib/media'
import { lockScroll, unlockScroll } from '../../lib/hooks'

const slide = {
  enter: (d) => ({ opacity: 0, x: d * 90, scale: 0.97 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (d) => ({ opacity: 0, x: d * -90, scale: 0.97 }),
}

/** Fullscreen photo viewer: arrows, keyboard, swipe, Esc, focus-trapped. */
export default function Lightbox({ photos, index, onClose, onIndex }) {
  const n = photos.length
  const photo = photos[index]
  const [dir, setDir] = useState(1)
  const dialog = useRef(null)
  const size = imageSizeOf(photo.src)

  const go = useCallback(
    (step) => {
      setDir(step)
      onIndex((index + step + n) % n)
    },
    [index, n, onIndex],
  )

  // scroll lock + remember / restore focus
  useEffect(() => {
    const previous = document.activeElement
    lockScroll()
    dialog.current?.focus()
    return () => {
      unlockScroll()
      previous?.focus?.({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Tab') {
        const items = dialog.current?.querySelectorAll('button')
        if (!items?.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  // warm up the neighbours so arrows feel instant
  useEffect(() => {
    ;[1, -1].forEach((s) => {
      const img = new Image()
      img.src = asset(photos[(index + s + n) % n].src)
    })
  }, [index, n, photos])

  const onDragEnd = (_, info) => {
    if (info.offset.x < -70 || info.velocity.x < -450) go(1)
    else if (info.offset.x > 70 || info.velocity.x > 450) go(-1)
  }

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-midnight-950/92 px-4 backdrop-blur-xl outline-none"
    >
      <button type="button" onClick={onClose} aria-label="Close photo viewer" className="glass absolute z-10 grid h-11 w-11 place-items-center rounded-full text-cream/90 hover:text-gold" style={{ top: 'max(1rem, env(safe-area-inset-top))', right: 'calc(max(1rem, env(safe-area-inset-right)) + 3.5rem)' }}>
        <X size={18} aria-hidden />
      </button>

      <div className="flex w-full flex-1 items-center justify-center overflow-hidden pt-16" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.figure
            key={index}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={onDragEnd}
            className="flex max-w-full touch-pan-y flex-col items-center"
          >
            <div className="bg-[#fff4f8] p-2.5 shadow-lift sm:p-3">
              <img
                src={asset(photo.src)}
                alt={photo.alt ?? photo.caption ?? ''}
                width={size?.width}
                height={size?.height}
                draggable={false}
                className="block h-auto max-h-[calc(100dvh-21rem)] w-auto max-w-[min(88vw,1000px)] sm:max-h-[calc(100dvh-20rem)]"
              />
            </div>
            <figcaption className="mt-5 max-w-lg px-2 text-center">
              {photo.caption && <p className="font-hand text-3xl leading-tight text-cream">{photo.caption}</p>}
              {photo.note && <p className="mt-2 max-h-[5.5rem] overflow-y-auto font-sans text-sm font-light leading-relaxed text-cream/70 sm:text-base">{photo.note}</p>}
              {photo.date && <p className="mt-2 text-[0.62rem] uppercase tracking-[0.35em] text-gold/70">{photo.date}</p>}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-6 pb-6 pt-4" style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="glass grid h-11 w-11 place-items-center rounded-full text-cream/90 hover:text-gold">
          <ChevronLeft size={20} aria-hidden />
        </button>
        <span className="min-w-[4.5rem] text-center text-xs uppercase tracking-[0.3em] text-cream/55" aria-live="polite">
          {index + 1} / {n}
        </span>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="glass grid h-11 w-11 place-items-center rounded-full text-cream/90 hover:text-gold">
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
    </motion.div>
  )
}
