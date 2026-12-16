import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const rnd = (a, b) => a + Math.random() * (b - a)

/** Soft round glow, drawn once and re-used for dust & bright stars. */
function makeGlow() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,240,248,1)')
  grad.addColorStop(0.25, 'rgba(255,209,227,.55)')
  grad.addColorStop(1, 'rgba(255,209,227,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return c
}

/**
 * Twinkling stars, drifting dust and the occasional shooting star on one cheap canvas.
 * `boost` (0 → 1) makes everything livelier – used as the countdown nears zero.
 */
export default function Starfield({ className = '', density = 1, dust = 24, shooting = true, boost = 0 }) {
  const canvasRef = useRef(null)
  const boostRef = useRef(boost)
  const reduce = useReducedMotion()

  useEffect(() => {
    boostRef.current = boost
  }, [boost])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const glow = makeGlow()
    let w = 0
    let h = 0
    let raf = 0
    let last = performance.now()
    let time = 0
    let stars = []
    let motes = []
    const shots = []
    let nextShot = rnd(2.5, 6)

    const build = () => {
      const r = canvas.getBoundingClientRect()
      const phone = window.innerWidth < 640
      const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2)
      w = r.width
      h = r.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(phone ? 140 : 420, Math.round(((w * h) / 9500) * density))
      stars = Array.from({ length: n }, () => ({
        x: rnd(0, w),
        y: rnd(0, h),
        r: Math.random() < 0.08 ? rnd(1.3, 2) : rnd(0.3, 1.1),
        a: rnd(0.3, 0.95),
        s: rnd(0.5, 1.8),
        p: rnd(0, 6.283),
        warm: Math.random() < 0.2,
      }))
      motes = Array.from({ length: phone ? Math.ceil(dust / 2) : dust }, () => ({
        x: rnd(0, w),
        y: rnd(0, h),
        r: rnd(2, 6),
        vy: rnd(3, 11),
        vx: rnd(-4, 4),
        a: rnd(0.08, 0.28),
        p: rnd(0, 6.283),
      }))
      if (reduce) draw(0)
    }

    const draw = (dt) => {
      const b = boostRef.current
      time += dt * (1 + b * 1.6)
      ctx.clearRect(0, 0, w, h)

      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(time * s.s + s.p)
        const a = Math.min(1, s.a * tw * (1 + b * 0.5))
        ctx.fillStyle = s.warm ? `rgba(255,225,240,${a})` : `rgba(255,235,246,${a})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, 6.283)
        ctx.fill()
        if (s.r > 1.25) {
          ctx.globalAlpha = a * 0.55
          ctx.drawImage(glow, s.x - s.r * 5, s.y - s.r * 5, s.r * 10, s.r * 10)
          ctx.globalAlpha = 1
        }
      }

      for (const m of motes) {
        m.y -= m.vy * dt * (1 + b * 3)
        m.x += (m.vx + Math.sin(time * 0.6 + m.p) * 5) * dt
        if (m.y < -20) {
          m.y = h + 20
          m.x = rnd(0, w)
        }
        const a = m.a * (0.7 + 0.3 * Math.sin(time * 0.9 + m.p)) * (1 + b * 0.9)
        ctx.globalAlpha = Math.min(0.6, a)
        ctx.drawImage(glow, m.x - m.r * 3, m.y - m.r * 3, m.r * 6, m.r * 6)
      }
      ctx.globalAlpha = 1

      if (shooting && !reduce) {
        nextShot -= dt * (1 + b * 3)
        if (nextShot <= 0) {
          nextShot = rnd(5, 11) / (1 + b * 2)
          shots.push({ x: rnd(w * 0.25, w), y: rnd(0, h * 0.45), vx: -rnd(520, 820), vy: rnd(220, 380), life: 0, max: rnd(0.7, 1.1) })
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]
          s.life += dt
          s.x += s.vx * dt
          s.y += s.vy * dt
          const k = 1 - s.life / s.max
          if (k <= 0) {
            shots.splice(i, 1)
            continue
          }
          const len = 90
          const mag = Math.hypot(s.vx, s.vy)
          const tx = s.x - (s.vx / mag) * len
          const ty = s.y - (s.vy / mag) * len
          const g = ctx.createLinearGradient(s.x, s.y, tx, ty)
          g.addColorStop(0, `rgba(255,240,248,${0.85 * k})`)
          g.addColorStop(1, 'rgba(255,240,248,0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(tx, ty)
          ctx.stroke()
        }
      }
    }

    // the sky moves slowly, so 30 fps looks identical and halves the work
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 30) return
      const dt = Math.min(0.06, (now - last) / 1000)
      last = now
      draw(dt)
    }

    build()
    const ro = new ResizeObserver(build)
    ro.observe(canvas)
    if (!reduce) raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [density, dust, shooting, reduce])

  return <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 h-full w-full ${className}`} />
}
