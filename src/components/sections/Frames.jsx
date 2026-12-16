import { useEffect, useRef, useState } from 'react'
import { asset, imageSizeOf } from '../../lib/media'

/**
 * Photo frames. Every frame wraps the SAME <PhotoImg>, which is sized from the photo's real
 * pixel dimensions – so nothing is ever cropped, stretched or squashed, whatever the frame.
 */
export function PhotoImg({ photo, className = '' }) {
  const size = imageSizeOf(photo.src)
  const ref = useRef(null)
  const [loaded, setLoaded] = useState(false)

  // cached images can finish before React attaches onLoad
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true)
  }, [])

  return (
    <img
      ref={ref}
      src={asset(photo.src)}
      alt={photo.alt ?? photo.caption ?? ''}
      width={size?.width}
      height={size?.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={() => setLoaded(true)}
      style={!size && !loaded ? { aspectRatio: '4 / 5' } : undefined}
      className={`block h-auto w-full transition-[opacity,filter] duration-[1400ms] ease-out ${loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md'} ${className}`}
    />
  )
}

const Meta = ({ photo, className = '' }) =>
  photo.date ? <span className={`font-sans text-[0.6rem] uppercase tracking-[0.3em] ${className}`}>{photo.date}</span> : null

/* 1 ─ Polaroid ───────────────────────────────────────────────────────────── */
function Polaroid({ photo }) {
  return (
    <div className="paper relative bg-[#fff6f9] p-3 pb-4 shadow-polaroid sm:p-3.5 sm:pb-5">
      <div className="relative overflow-hidden bg-[#1a1a1a]">
        <PhotoImg photo={photo} />
        <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_0_34px_rgba(0,0,0,.28)]" />
      </div>
      <div className="flex min-h-[3.4rem] flex-col items-center justify-center pt-3 text-center">
        <p className="font-hand text-[1.55rem] leading-[1.05] text-ink">{photo.caption}</p>
        <Meta photo={photo} className="mt-1 text-ink/45" />
      </div>
    </div>
  )
}

/* 2 ─ 35mm film strip ────────────────────────────────────────────────────── */
function Film({ photo, index = 0 }) {
  const n = String(index + 12).padStart(2, '0')
  return (
    <div>
      <div className="relative bg-[#0b0b0e] py-3 shadow-polaroid">
        <div className="grid grid-cols-[26px_1fr_26px] sm:grid-cols-[30px_1fr_30px]">
          <div aria-hidden className="sprockets-y opacity-90" />
          <div className="px-2">
            <div className="overflow-hidden bg-black">
              <PhotoImg photo={photo} className="sepia-[.12] saturate-[1.05]" />
            </div>
          </div>
          <div aria-hidden className="sprockets-y opacity-90" />
        </div>
        <div aria-hidden className="mt-2 flex justify-between px-9 font-mono text-[9px] tracking-[0.22em] text-amber-300/60">
          <span>▸ {n}</span>
          <span>SAFETY FILM 400</span>
          <span>{n}A</span>
        </div>
      </div>
      <div className="px-2 pt-4 text-center">
        <p className="font-hand text-[1.55rem] leading-tight text-cream/90">{photo.caption}</p>
        <Meta photo={photo} className="text-cream/40" />
      </div>
    </div>
  )
}

/* 3 ─ Vintage mat with ruled border ──────────────────────────────────────── */
function Vintage({ photo }) {
  const corner = 'absolute h-2.5 w-2.5 border-[#c0668f]'
  return (
    <div className="paper relative bg-[#f9dce8] p-5 pb-6 shadow-polaroid sm:p-6 sm:pb-7">
      <div aria-hidden className="pointer-events-none absolute inset-2 border border-[#d98fb0]/55" />
      <div aria-hidden className="pointer-events-none absolute inset-[11px] border border-[#d98fb0]/30" />
      <span aria-hidden className={`${corner} left-[5px] top-[5px] border-l-2 border-t-2`} />
      <span aria-hidden className={`${corner} right-[5px] top-[5px] border-r-2 border-t-2`} />
      <span aria-hidden className={`${corner} bottom-[5px] left-[5px] border-b-2 border-l-2`} />
      <span aria-hidden className={`${corner} bottom-[5px] right-[5px] border-b-2 border-r-2`} />
      <div className="relative bg-[#4a1a35] p-[3px] shadow-[0_0_0_1px_rgba(0,0,0,.45),inset_0_0_0_1px_rgba(255,255,255,.08)]">
        <PhotoImg photo={photo} className="sepia-[.16] contrast-[1.03] transition-[filter] group-hover:sepia-0" />
      </div>
      <p className="mt-4 text-center font-display text-[1.2rem] italic tracking-wide text-[#6b2a4a]">{photo.caption}</p>
      <Meta photo={photo} className="mt-1 block text-center text-[#6b2a4a]/55" />
    </div>
  )
}

/* 4 ─ Gilded gallery frame with a brass plaque ───────────────────────────── */
function Gold({ photo }) {
  return (
    <div>
      <div className="p-[9px] shadow-lift" style={{ background: 'linear-gradient(135deg,#ffe6f0 0%,#d9578a 22%,#ffc9de 46%,#b83d70 72%,#ffd9e8 100%)' }}>
        <div className="p-[6px]" style={{ background: 'linear-gradient(135deg,#8f2c58,#e8709f 50%,#8f2c58)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.35)' }}>
          <div className="bg-[#4a1238] p-2.5 shadow-[inset_0_2px_12px_rgba(0,0,0,.7)] sm:p-3">
            <PhotoImg photo={photo} />
          </div>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-3 w-fit max-w-[88%] px-5 py-1.5 text-center shadow-lg" style={{ background: 'linear-gradient(180deg,#ffd1e3,#e8709f)' }}>
        <p className="font-display text-[0.95rem] font-medium uppercase tracking-[0.18em] text-[#5a1538]">{photo.caption}</p>
      </div>
    </div>
  )
}

/* 5 ─ Taped-in scrapbook photo with a torn note ──────────────────────────── */
function Tape({ photo }) {
  return (
    <div>
      <div className="relative bg-[#fffafc] p-2 shadow-polaroid sm:p-2.5">
        <span aria-hidden className="tape absolute -top-3 left-3 z-10 h-6 w-20 -rotate-[8deg]" />
        <span aria-hidden className="tape absolute -top-3 right-3 z-10 h-6 w-20 rotate-[7deg]" />
        <PhotoImg photo={photo} />
      </div>
      <div className="paper relative z-10 -mt-4 ml-[7%] w-[86%] -rotate-[2deg] px-4 py-2.5 shadow-lg" style={{ clipPath: 'polygon(0 4%,3% 0,12% 3%,25% 0,40% 3%,55% 0,70% 3%,85% 0,97% 3%,100% 0,100% 96%,96% 100%,85% 97%,70% 100%,52% 97%,36% 100%,20% 97%,8% 100%,0 96%)' }}>
        <p className="font-hand text-[1.45rem] leading-tight text-ink">{photo.caption}</p>
      </div>
    </div>
  )
}

/* 6 ─ Arched window ───────────────────────────────────────────────────────── */
function Arch({ photo }) {
  return (
    <div className="pr-3 pt-1">
      <div className="relative">
        <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-[999px] border border-gold/45" />
        <div className="relative overflow-hidden rounded-t-[999px] bg-midnight-800 shadow-lift ring-1 ring-gold/30">
          <PhotoImg photo={photo} />
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-t-[999px] shadow-[inset_0_0_40px_rgba(43,11,32,.5)]" />
        </div>
      </div>
      <div className="mt-6 text-center">
        <p className="font-display text-[1.35rem] italic text-cream">{photo.caption}</p>
        <Meta photo={photo} className="mt-1 block text-gold/60" />
      </div>
    </div>
  )
}

export const FRAMES = { polaroid: Polaroid, film: Film, vintage: Vintage, gold: Gold, tape: Tape, arch: Arch }
export const PORTRAIT_FRAMES = ['polaroid', 'vintage', 'film', 'gold', 'tape', 'arch']
export const LANDSCAPE_FRAMES = ['polaroid', 'gold', 'vintage', 'tape', 'film']
