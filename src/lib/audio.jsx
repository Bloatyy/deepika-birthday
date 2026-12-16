import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { music } from '../data/content'
import { asset, fileExists } from './media'
import { createHappyTune } from './synth'

const AudioContextValue = createContext(null)
export const useAudio = () => useContext(AudioContextValue)

/** Background track from public/music (fades in/out, loops). */
function createFileEngine(src, volume, onBlocked) {
  const el = new Audio(asset(src))
  el.loop = true
  el.preload = 'auto'
  el.volume = 0
  let raf = 0
  const fadeTo = (to, ms, then) => {
    cancelAnimationFrame(raf)
    const from = el.volume
    const t0 = performance.now()
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms)
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k))
      if (k < 1) raf = requestAnimationFrame(step)
      else then?.()
    }
    raf = requestAnimationFrame(step)
  }
  return {
    el,
    setPlaying(on, { immediate = false } = {}) {
      if (on) {
        const p = el.play()
        p?.catch(onBlocked)
        fadeTo(volume, 1800)
      } else if (immediate) {
        cancelAnimationFrame(raf)
        el.pause()
        el.volume = 0
      } else {
        fadeTo(0, 700, () => el.pause())
      }
    },
  }
}

export function AudioProvider({ children }) {
  // First track that actually exists: your song, otherwise the built-in loop file.
  const track = [music.src, music.fallbackSrc].find((p) => p && fileExists(p))
  const hasFile = !!track
  const available = hasFile || music.useBuiltInMelodyIfMissing

  const [enabled, setEnabled] = useState(false) // what the person chose
  const [ducked, setDucked] = useState(false) // a video with sound is playing
  const [tabHidden, setTabHidden] = useState(false)

  const engineRef = useRef(null)
  const flags = useRef({ enabled: false, ducked: false, hidden: false })
  const choice = useRef(null) // 'on' | 'off' once she has used the button herself

  const ensureEngine = useCallback(() => {
    if (engineRef.current) return engineRef.current
    const blocked = () => {
      // The browser refused to start audio – reflect that honestly in the UI.
      flags.current.enabled = false
      setEnabled(false)
    }
    if (hasFile) {
      const eng = createFileEngine(track, music.volume, blocked)
      // File can't be decoded / 404 → fall back to the built-in melody if allowed.
      eng.el.addEventListener('error', () => {
        if (!music.useBuiltInMelodyIfMissing) return blocked()
        engineRef.current = createHappyTune({ volume: music.volume })
        engineRef.current.setPlaying(flags.current.enabled && !flags.current.ducked && !flags.current.hidden)
      })
      engineRef.current = eng
    } else {
      engineRef.current = createHappyTune({ volume: music.volume })
    }
    return engineRef.current
  }, [hasFile, track])

  // Re-evaluate whether sound should be audible right now.
  const apply = useCallback(
    (opts) => {
      const f = flags.current
      const want = f.enabled && !f.ducked && !f.hidden
      if (!want && !engineRef.current) return
      ensureEngine().setPlaying(want, opts)
    },
    [ensureEngine],
  )

  const toggle = useCallback(() => {
    if (!available) return
    // iPhone: play as "media" so the silent switch doesn't mute the music (Safari 16.4+)
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'
    } catch {
      /* not supported – fine */
    }
    flags.current.enabled = !flags.current.enabled
    choice.current = flags.current.enabled ? 'on' : 'off'
    setEnabled(flags.current.enabled)
    apply() // called synchronously inside the click so browsers allow audio to start
  }, [apply, available])

  // Called from a tap (the "memory lane" button): start the music for the journey unless she already turned it off.
  const start = useCallback(() => {
    if (!available || flags.current.enabled || choice.current === 'off') return
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'
    } catch {
      /* not supported – fine */
    }
    flags.current.enabled = true
    setEnabled(true)
    apply()
  }, [apply, available])

  const duck = useCallback(
    (on) => {
      if (flags.current.ducked === on) return
      flags.current.ducked = on
      setDucked(on)
      apply()
    },
    [apply],
  )

  // Start loading the track right away, so the first tap on a phone plays instantly.
  useEffect(() => {
    if (hasFile) ensureEngine()
  }, [hasFile, ensureEngine])

  // Never keep playing in a background tab / locked phone.
  useEffect(() => {
    const onVis = () => {
      flags.current.hidden = document.hidden
      setTabHidden(document.hidden)
      apply({ immediate: document.hidden })
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [apply])

  const value = useMemo(
    () => ({ available, enabled, playing: enabled && !ducked && !tabHidden, ducked, toggle, start, duck }),
    [available, enabled, ducked, tabHidden, toggle, start, duck],
  )

  return <AudioContextValue.Provider value={value}>{children}</AudioContextValue.Provider>
}
