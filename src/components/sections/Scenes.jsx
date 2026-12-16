import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Clapperboard, Film, Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { videos } from '../../data/content'
import { useAudio } from '../../lib/audio'
import { asset, fileExists } from '../../lib/media'
import { fill } from '../../lib/text'

const EASE = [0.22, 1, 0.36, 1]
const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}
const hintRatio = (o) => (o === 'portrait' ? 9 / 16 : 16 / 9)
// A clip that was filmed sideways can be turned upright with `rotate: -90` or `90` in content.js
const isTurned = (rot) => Math.abs(rot || 0) % 180 === 90

/**
 * Coordinates all scenes: only one video plays at a time, the sound choice carries over
 * from scene to scene, and the background music ducks while a video is audible.
 */
function useSceneGroup() {
  const { duck } = useAudio()
  const players = useRef(new Map())
  const audible = useRef(new Set())
  const sound = useRef(false)
  const group = useMemo(
    () => ({
      register(id, api) {
        players.current.set(id, api)
        return () => players.current.delete(id)
      },
      pauseOthers(id) {
        players.current.forEach((api, k) => k !== id && api.pause())
      },
      setAudible(id, on) {
        if (on) audible.current.add(id)
        else audible.current.delete(id)
        duck(audible.current.size > 0)
      },
      wantsSound: () => sound.current,
      setWantsSound: (v) => (sound.current = v),
    }),
    [duck],
  )
  useEffect(
    () => () => {
      audible.current.clear()
      duck(false)
    },
    [duck],
  )
  return group
}

const Strip = ({ vertical }) => <div aria-hidden className={`${vertical ? 'sprockets-y' : 'sprockets-x h-[14px]'} opacity-80`} />

/** Dev-only stand-in for a video file that hasn't been added yet. */
function Placeholder({ scene, ratio }) {
  return (
    <div className="relative grid place-items-center border border-dashed border-gold/40 bg-midnight-900/70 p-6 text-center" style={{ aspectRatio: ratio }}>
      <div>
        <Film size={30} className="mx-auto text-gold/70" aria-hidden />
        <p className="mt-3 font-display text-lg italic text-cream/80">Your video goes here</p>
        <p className="mt-2 break-all font-mono text-[0.68rem] text-cream/45">public/{scene.src}</p>
        <p className="mt-3 text-[0.62rem] uppercase tracking-[0.25em] text-cream/30">only visible while editing</p>
      </div>
    </div>
  )
}

function SceneVideo({ scene, index, total, group, onEnded }) {
  const frameRef = useRef(null)
  const boxRef = useRef(null)
  const videoRef = useRef(null)
  const userPaused = useRef(false)
  const near = useInView(frameRef, { margin: '700px 0px', once: true }) // start loading shortly before it's seen
  const focused = useInView(frameRef, { amount: 0.6 }) // mostly on screen → eligible to play

  const rot = scene.rotate || 0
  const turned = isTurned(rot)
  const [ratio, setRatio] = useState(() => hintRatio(scene.orientation))
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [ended, setEnded] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [failed, setFailed] = useState(false)

  const portrait = ratio < 1
  const pct = duration ? Math.min(100, (time / duration) * 100) : 0

  const attempt = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = !group.wantsSound()
    const p = v.play()
    // Browsers may refuse sound without a tap → fall back to muted instead of failing.
    p?.catch(() => {
      if (!v.muted) {
        v.muted = true
        v.play().catch(() => {})
      }
    })
  }, [group])

  // let the coordinator pause this one when another starts
  useEffect(() => group.register(scene.id, { pause: () => videoRef.current?.pause() }), [group, scene.id])

  // autoplay (muted unless sound was already chosen) once mostly in view; pause when it leaves
  useEffect(() => {
    const v = videoRef.current
    if (!v) return undefined
    if (!focused) {
      v.pause()
      userPaused.current = false
      return undefined
    }
    if (!near || failed || userPaused.current) return undefined
    const t = setTimeout(attempt, 450)
    return () => clearTimeout(t)
  }, [focused, near, failed, attempt])

  // never keep playing in a hidden tab
  useEffect(() => {
    const onVis = () => document.hidden && videoRef.current?.pause()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (!v.paused && !v.ended) {
      userPaused.current = true
      v.pause()
    } else {
      userPaused.current = false
      group.setWantsSound(true) // she tapped play → sound is expected
      attempt()
    }
  }
  const toggleMute = () => {
    const v = videoRef.current
    v.muted = !v.muted
    group.setWantsSound(!v.muted)
    if (v.paused && !v.muted && focused) attempt()
  }
  const fullscreen = () => {
    const el = boxRef.current
    const v = videoRef.current
    if (document.fullscreenElement) document.exitFullscreen?.()
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen()
    else v.webkitEnterFullscreen?.() // iPhone Safari
  }

  // Width follows the video's real shape and never exceeds 70% of the screen height or the column (see .scene-frame in index.css).
  return (
    <div ref={frameRef} className="scene-frame relative mx-auto" style={{ '--r': ratio, '--pad': portrait ? '40px' : '0px' }}>
      <div className="relative bg-[#0a0a0c] shadow-lift ring-1 ring-gold/20">
        <div className={portrait ? 'grid grid-cols-[20px_1fr_20px] py-0' : 'py-0'}>
          {portrait ? <Strip vertical /> : <Strip />}
          <div
            ref={boxRef}
            className="fs-target group/video relative overflow-hidden bg-black"
            style={{ aspectRatio: ratio }}
            onClick={(e) => (e.target === e.currentTarget || e.target === videoRef.current) && toggle()}
          >
            <video
              ref={videoRef}
              src={near ? `${asset(scene.src)}#t=0.1` : undefined}
              poster={scene.poster ? asset(scene.poster) : undefined}
              preload="metadata"
              playsInline
              muted
              className={turned ? 'turned-video absolute left-1/2 top-1/2 max-w-none object-contain' : 'absolute inset-0 h-full w-full object-contain'}
              style={
                rot
                  ? turned
                    ? { transform: `translate(-50%, -50%) rotate(${rot}deg)`, width: `${100 / ratio}%`, height: `${100 * ratio}%` } // swap width/height so the turned clip fills its frame exactly
                    : { transform: `rotate(${rot}deg)` }
                  : undefined
              }
              onLoadedMetadata={(e) => {
                const v = e.currentTarget
                setDuration(Number.isFinite(v.duration) ? v.duration : 0)
                if (v.videoWidth && v.videoHeight) setRatio(turned ? v.videoHeight / v.videoWidth : v.videoWidth / v.videoHeight) // real shape – never stretched
              }}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
              onPlay={(e) => {
                setPlaying(true)
                setEnded(false)
                group.pauseOthers(scene.id)
                group.setAudible(scene.id, !e.currentTarget.muted)
              }}
              onPause={() => {
                setPlaying(false)
                group.setAudible(scene.id, false)
              }}
              onVolumeChange={(e) => {
                setMuted(e.currentTarget.muted)
                if (!e.currentTarget.paused) group.setAudible(scene.id, !e.currentTarget.muted)
              }}
              onEnded={() => {
                setEnded(true)
                setPlaying(false)
                group.setAudible(scene.id, false)
                if (focused) onEnded(index)
              }}
              onError={() => setFailed(true)}
            />

            {failed && (
              <div className="absolute inset-0 grid place-items-center bg-midnight-900 p-6 text-center">
                <p className="font-display text-lg italic text-cream/70">This video couldn’t be played in this browser.</p>
              </div>
            )}

            {/* centre play / replay */}
            <AnimatePresence>
              {!playing && !failed && (
                <motion.button
                  type="button"
                  onClick={toggle}
                  aria-label={ended ? `Replay ${scene.title}` : `Play ${scene.title}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                  className="glass absolute left-1/2 top-1/2 z-10 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-cream shadow-glow"
                >
                  {ended ? <RotateCcw size={24} aria-hidden /> : <Play size={26} className="translate-x-[2px]" fill="currentColor" aria-hidden />}
                </motion.button>
              )}
            </AnimatePresence>

            {/* "sound is off" nudge while it autoplays muted */}
            <AnimatePresence>
              {playing && muted && (
                <motion.button type="button" onClick={toggleMute} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass absolute right-3 top-3 z-10 flex items-center gap-2 rounded-full px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-cream/90">
                  <VolumeX size={13} aria-hidden /> Tap for sound
                </motion.button>
              )}
            </AnimatePresence>

            {/* controls */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-9 text-cream/90">
              <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:text-gold">
                {playing ? <Pause size={18} fill="currentColor" aria-hidden /> : <Play size={18} fill="currentColor" aria-hidden />}
              </button>
              <span className="hidden w-[5.4rem] shrink-0 text-[0.7rem] tabular-nums text-cream/70 sm:inline">
                {fmt(time)} / {fmt(duration)}
              </span>
              <input
                type="range"
                className="scrub min-w-0 flex-1"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(time, duration || 0)}
                aria-label={`Seek ${scene.title}`}
                style={{ '--p': `${pct}%` }}
                onChange={(e) => {
                  const t = Number(e.target.value)
                  videoRef.current.currentTime = t
                  setTime(t)
                }}
              />
              <button type="button" onClick={toggleMute} aria-label={muted ? 'Turn video sound on' : 'Mute video'} aria-pressed={!muted} className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:text-gold">
                {muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
              </button>
              <button type="button" onClick={fullscreen} aria-label="Full screen" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:text-gold">
                <Maximize size={16} aria-hidden />
              </button>
            </div>
          </div>
          {portrait ? <Strip vertical /> : <Strip />}
        </div>
      </div>
    </div>
  )
}

function Scene({ scene, index, total, group, onEnded }) {
  const ref = useRef(null)
  const ratio = hintRatio(scene.orientation)
  const portrait = ratio < 1
  const flip = portrait && index % 2 === 1
  return (
    <motion.article
      ref={ref}
      id={scene.id}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.2, ease: EASE }}
      className={`mx-auto flex w-full max-w-5xl scroll-mt-10 flex-col items-center gap-9 px-5 ${portrait ? `md:items-center md:gap-14 ${flip ? 'md:flex-row-reverse' : 'md:flex-row'}` : ''}`}
    >
      <div className={portrait ? 'w-full md:w-auto md:shrink-0' : 'w-full'}>
        {scene.missing ? <Placeholder scene={scene} ratio={ratio} /> : <SceneVideo scene={scene} index={index} total={total} group={group} onEnded={onEnded} />}
      </div>

      <div className={`w-full min-w-0 max-w-md break-words ${portrait ? 'text-center md:text-left' : 'text-center'}`}>
        <p className="eyebrow inline-flex items-center gap-2.5">
          <Clapperboard size={14} aria-hidden /> Scene {String(index + 1).padStart(2, '0')}
          <span className="text-cream/30">/ {String(total).padStart(2, '0')}</span>
        </p>
        <h3 className="mt-4 text-balance font-display text-[clamp(1.9rem,5vw,3rem)] italic leading-[1.1] text-cream">{fill(scene.title)}</h3>
        {scene.caption && <p className="mt-3 font-sans text-base font-light leading-relaxed text-cream/65">{fill(scene.caption)}</p>}
        {scene.message && (
          <div className={`mt-6 border-gold/40 ${portrait ? 'border-l-0 md:border-l md:pl-5' : ''}`}>
            <p className="font-hand text-[1.7rem] leading-snug text-gold-200">{fill(scene.message)}</p>
          </div>
        )}
      </div>
    </motion.article>
  )
}

/** Section 3 – video memories as scenes of a little movie. */
export default function Scenes() {
  const group = useSceneGroup()
  const scenes = useMemo(() => {
    const all = videos.items.map((v, i) => ({ ...v, id: `scene-${i}`, missing: !fileExists(v.src) }))
    // while editing you see placeholders; on the live site only real videos are shown
    return import.meta.env.DEV ? all : all.filter((s) => !s.missing)
  }, [])

  const next = useCallback(
    (i) => {
      const target = scenes[i + 1]
      if (target && !target.missing) document.getElementById(target.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    },
    [scenes],
  )

  if (!scenes.length) return null

  return (
    <section id="scenes" data-chapter="scenes" data-label="Scenes" className="relative py-28 sm:py-36">
      {/* the "theatre": deepest black in the middle, melting into the night sky at both ends */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-black/80 to-transparent" />
      <motion.div aria-hidden initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} className="absolute inset-x-0 top-24 h-[2px] origin-center bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

      <div className="mx-auto mb-20 max-w-3xl px-6 text-center sm:mb-28">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.5, ease: EASE }}>
          <p className="eyebrow">{fill(videos.eyebrow)}</p>
          <h2 className="mt-6 text-balance font-display text-[clamp(2.4rem,7vw,4.8rem)] italic leading-[1.08] text-cream">{fill(videos.title)}</h2>
          <p className="mt-5 text-[0.65rem] uppercase tracking-[0.5em] text-cream/35">now showing</p>
        </motion.div>
      </div>

      <div className="flex flex-col gap-28 sm:gap-40">
        {scenes.map((s, i) => (
          <Scene key={s.id} scene={s} index={i} total={scenes.length} group={group} onEnded={next} />
        ))}
      </div>
    </section>
  )
}
