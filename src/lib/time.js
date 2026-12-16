/**
 * Everything time-related.
 *
 * The countdown is always calculated from the real clock (Date.now()) against an absolute moment
 * in time — never from a manually running timer — and the device clock is corrected against the
 * web server's clock, so a phone with a wrong clock can't open the surprise early (or late).
 */

/** "2026-12-17T00:00:00+05:30" → epoch ms. A missing UTC offset is treated as India time. */
export function parseTarget(iso) {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(iso.trim())
  if (!hasZone) {
    console.warn(
      `[countdown] "${iso}" has no time-zone offset. Assuming Asia/Kolkata (+05:30). ` +
        'Write it like 2026-12-17T00:00:00+05:30 to be explicit.',
    )
  }
  return new Date(hasZone ? iso : `${iso}+05:30`).getTime()
}

/** Whole days / hours / minutes / seconds left (rounded up, so the display hits 0 exactly on time). */
export function splitDuration(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return {
    totalSeconds: total,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export const pad = (n) => String(n).padStart(2, '0')

/** Pretty date for the target, always rendered in the configured time zone. */
export function formatTargetDate(ms, timeZone = 'Asia/Kolkata') {
  try {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone }).format(new Date(ms))
  } catch {
    return ''
  }
}

/**
 * How far is this device's clock from the server's? (server − device, in ms)
 * Uses the HTTP `Date` header of a tiny request to the page's own host. Returns null if unavailable.
 */
export async function measureClockOffset() {
  try {
    const url = new URL(window.location.href)
    url.hash = ''
    url.searchParams.set('_clk', String(Date.now()))
    const t0 = Date.now()
    const res = await fetch(url.toString(), { method: 'HEAD', cache: 'no-store' })
    const t1 = Date.now()
    const header = res.headers.get('date')
    if (!res.ok || !header) return null
    const age = Number(res.headers.get('age')) || 0
    const server = new Date(header).getTime() + age * 1000
    if (Number.isNaN(server)) return null
    // The header only has 1-second resolution (it's truncated), so add half a second on average.
    const offset = server + 500 - (t0 + t1) / 2
    // Ignore absurd values (a broken proxy/cache) – trust the device clock instead.
    return Math.abs(offset) > 3 * 86400 * 1000 ? null : offset
  } catch {
    return null
  }
}
