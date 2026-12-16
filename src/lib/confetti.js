import confetti from 'canvas-confetti'

// Pinks and cream.
const COLORS = ['#ff9ec4', '#ffd1e3', '#fff0f5', '#ffa8cb', '#ffd0e1', '#e8709f']

const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 95, ticks: 240, gravity: 0.9 }

let heart
const getHeart = () =>
  (heart ||= confetti.shapeFromPath({
    path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  }))

/** One soft burst. */
export function burst(origin = { x: 0.5, y: 0.6 }, extra = {}) {
  confetti({ ...base, particleCount: 80, spread: 75, startVelocity: 36, scalar: 0.95, origin, ...extra })
}

/** Two cannons from the bottom corners + a centre burst – used for the midnight reveal. */
export function celebrate() {
  burst({ x: 0.5, y: 0.55 }, { particleCount: 120, spread: 100, startVelocity: 45 })
  setTimeout(() => {
    burst({ x: 0.05, y: 0.85 }, { angle: 60, spread: 70, startVelocity: 55, particleCount: 70 })
    burst({ x: 0.95, y: 0.85 }, { angle: 120, spread: 70, startVelocity: 55, particleCount: 70 })
  }, 350)
}

/** Gentle confetti rain from the top for a few seconds. */
export function rain(ms = 4500) {
  const end = Date.now() + ms
  const frame = () => {
    confetti({ ...base, particleCount: 2, angle: 90, spread: 160, startVelocity: 12, gravity: 0.6, scalar: 0.9, origin: { x: Math.random(), y: -0.05 }, ticks: 420 })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}

/** A little cloud of hearts + sparkles from a point. */
export function hearts(origin = { x: 0.5, y: 0.6 }) {
  confetti({
    ...base,
    shapes: [getHeart()],
    colors: ['#ffa8cb', '#ffd0e1', '#f06ea5', '#ffd1e3'],
    particleCount: 26,
    spread: 90,
    startVelocity: 30,
    scalar: 1.5,
    gravity: 0.55,
    drift: 0.2,
    origin,
  })
}

/** Tiny sparkle pop (hidden stars). */
export function sparkle(origin = { x: 0.5, y: 0.5 }) {
  confetti({ ...base, particleCount: 18, spread: 360, startVelocity: 14, scalar: 0.7, ticks: 90, gravity: 0.3, shapes: ['star'], colors: ['#ffd1e3', '#ff9ec4', '#fff0f6'], origin })
}

export const clearConfetti = () => confetti.reset()
