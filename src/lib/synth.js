/**
 * A cheerful "best friends" party loop – used only when there is no public/music/background.mp3.
 * ~118 BPM, bouncy bass, claps + hats, chord stabs and a catchy marimba-style melody.
 * Everything is synthesised with the Web Audio API, so there is nothing to download.
 * (Want a real song instead? Drop it at public/music/background.mp3.)
 */
export function createHappyTune({ volume = 0.5, context = null } = {}) {
  let ctx = null
  let master = null
  let dry = null
  let verb = null
  let echo = null
  let noise = null
  let timer = null
  let nextTime = 0
  let step = 0
  let wantPlaying = false

  const BPM = 118
  const EIGHTH = 60 / BPM / 2
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)
  const _ = null

  // 8 bars: C G Am F | C G F G   (the classic feel-good progression)
  const BARS = [
    { root: 36, fifth: 43, chord: [60, 64, 67], lead: [76, _, 79, 76, 84, _, 79, _] },
    { root: 43, fifth: 50, chord: [59, 62, 67], lead: [74, _, 79, 83, 79, _, 74, _] },
    { root: 33, fifth: 40, chord: [57, 60, 64], lead: [76, _, 81, 76, 72, _, 76, _] },
    { root: 41, fifth: 48, chord: [57, 60, 65], lead: [77, _, 81, 84, 81, 77, _, _] },
    { root: 36, fifth: 43, chord: [60, 64, 67], lead: [79, 79, 76, _, 84, _, _, 76] },
    { root: 43, fifth: 50, chord: [59, 62, 67], lead: [83, _, 79, 74, 79, _, _, _] },
    { root: 41, fifth: 48, chord: [57, 60, 65], lead: [81, 81, 77, _, 81, _, 84, _] },
    { root: 43, fifth: 50, chord: [59, 62, 67], lead: [79, _, 83, 86, 83, _, 79, _] },
  ]

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext
    ctx = context || new AC() // `context` lets us render this tune to a file with an OfflineAudioContext
    master = ctx.createGain()
    master.gain.value = 0
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16
    comp.ratio.value = 4
    master.connect(comp)
    comp.connect(ctx.destination)

    dry = ctx.createGain()
    dry.gain.value = 0.9
    dry.connect(master)

    // short, bright room – keeps it lively rather than dreamy
    const len = Math.floor(ctx.sampleRate * 1.1)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    verb = ctx.createConvolver()
    verb.buffer = buf
    const wet = ctx.createGain()
    wet.gain.value = 0.2
    verb.connect(wet)
    wet.connect(master)

    // dotted-eighth echo on the melody = instant "pop" bounce
    echo = ctx.createDelay(1)
    echo.delayTime.value = EIGHTH * 1.5
    const fb = ctx.createGain()
    fb.gain.value = 0.25
    echo.connect(fb)
    fb.connect(echo)
    const echoOut = ctx.createGain()
    echoOut.gain.value = 0.22
    echo.connect(echoOut)
    echoOut.connect(master)

    // one second of white noise for claps and hats
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const nd = nb.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
    noise = nb
  }

  const env = (g, t, peak, attack, decay) => {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }

  function kick(t) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(150, t)
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
    env(g, t, 0.55, 0.005, 0.28)
    o.connect(g)
    g.connect(dry)
    o.start(t)
    o.stop(t + 0.35)
  }

  function noiseHit(t, { freq, type, peak, decay, send = 0 }) {
    const s = ctx.createBufferSource()
    s.buffer = noise
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    const g = ctx.createGain()
    env(g, t, peak, 0.002, decay)
    s.connect(f)
    f.connect(g)
    g.connect(dry)
    if (send) {
      const sg = ctx.createGain()
      sg.gain.value = send
      g.connect(sg)
      sg.connect(verb)
    }
    s.start(t, Math.random() * 0.5)
    s.stop(t + decay + 0.05)
  }

  const clap = (t) => noiseHit(t, { freq: 1700, type: 'bandpass', peak: 0.22, decay: 0.16, send: 0.5 })
  const hat = (t, accent) => noiseHit(t, { freq: 7500, type: 'highpass', peak: accent ? 0.07 : 0.035, decay: 0.05 })

  function bassNote(m, t, len = EIGHTH * 1.6) {
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.value = mtof(m)
    const g = ctx.createGain()
    env(g, t, 0.34, 0.008, len)
    o.connect(g)
    g.connect(dry)
    o.start(t)
    o.stop(t + len + 0.1)
  }

  function stab(notes, t) {
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(3200, t)
    lp.frequency.exponentialRampToValueAtTime(900, t + 0.18)
    const g = ctx.createGain()
    env(g, t, 0.085, 0.004, 0.2)
    lp.connect(g)
    g.connect(dry)
    g.connect(verb)
    notes.forEach((n) => {
      const o = ctx.createOscillator()
      o.type = 'square'
      o.frequency.value = mtof(n)
      const og = ctx.createGain()
      og.gain.value = 0.35
      o.connect(og)
      og.connect(lp)
      o.start(t)
      o.stop(t + 0.3)
    })
  }

  // marimba / kalimba-ish lead
  function lead(m, t, accent) {
    const out = ctx.createGain()
    env(out, t, accent ? 0.2 : 0.15, 0.004, 0.45)
    ;[
      [1, 1],
      [4, 0.22],
      [9.2, 0.05],
    ].forEach(([mult, amp]) => {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = mtof(m) * mult
      const g = ctx.createGain()
      g.gain.value = amp
      o.connect(g)
      g.connect(out)
      o.start(t)
      o.stop(t + 0.6)
    })
    out.connect(dry)
    out.connect(verb)
    out.connect(echo)
  }

  function scheduleStep(t) {
    const bar = BARS[Math.floor(step / 8) % BARS.length]
    const pos = step % 8

    // drums: four-on-the-floor-lite + backbeat claps + steady hats
    if (pos === 0 || pos === 4 || pos === 7) kick(t)
    if (pos === 2 || pos === 6) clap(t)
    hat(t, pos % 2 === 1)

    // bass groove
    if (pos === 0) bassNote(bar.root, t)
    if (pos === 3) bassNote(bar.root, t, EIGHTH)
    if (pos === 4) bassNote(bar.fifth, t)
    if (pos === 6) bassNote(bar.root + 12, t, EIGHTH)

    // off-beat chord stabs
    if (pos === 1 || pos === 3 || pos === 5 || pos === 7) {
      if (pos !== 7 || Math.random() > 0.4) stab(bar.chord, t)
    }

    // melody
    const m = bar.lead[pos]
    if (m != null) lead(m, t, pos === 0 || pos === 4)
    else if (pos === 5 && Math.random() > 0.65) lead(bar.lead[4] + 12, t, false) // occasional sparkle

    step++
  }

  function tick() {
    if (!ctx) return
    while (nextTime < ctx.currentTime + 0.6) {
      scheduleStep(nextTime)
      nextTime += EIGHTH
    }
  }

  return {
    eighth: EIGHTH,
    /** Schedules `steps` eighth-notes from time 0 into the (offline) context – used to bake public/music/background.wav. */
    renderOffline(steps, t0 = 0.02) {
      if (!ctx) init()
      master.gain.value = volume
      for (let i = 0; i < steps; i++) {
        step = i
        scheduleStep(t0 + i * EIGHTH)
      }
    },
    /** Must be called from a user gesture the first time. */
    setPlaying(on, { immediate = false } = {}) {
      wantPlaying = on
      if (on) {
        if (!ctx) init()
        ctx.resume?.()
        const t = ctx.currentTime
        master.gain.cancelScheduledValues(t)
        master.gain.setTargetAtTime(volume, t, 0.4)
        if (!timer) {
          nextTime = ctx.currentTime + 0.1
          timer = setInterval(tick, 120)
          tick()
        }
      } else if (ctx) {
        const t = ctx.currentTime
        master.gain.cancelScheduledValues(t)
        master.gain.setTargetAtTime(0, t, immediate ? 0.02 : 0.2)
        const stop = () => {
          if (wantPlaying) return
          clearInterval(timer)
          timer = null
          ctx.suspend?.()
        }
        immediate ? stop() : setTimeout(stop, 800)
      }
    },
  }
}
