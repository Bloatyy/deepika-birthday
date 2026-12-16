import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useAudio } from '../lib/audio'

/** The small round music button that follows you everywhere. */
export default function MusicToggle() {
  const { available, enabled, playing, toggle } = useAudio()
  const [hint, setHint] = useState(true)

  // A soft pulse invites the first tap; it stops on its own after a while.
  useEffect(() => {
    const t = setTimeout(() => setHint(false), 16000)
    return () => clearTimeout(t)
  }, [])

  if (!available) return null
  const pulsing = hint && !enabled

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn background music off' : 'Turn background music on'}
      title={enabled ? 'Music: on' : 'Music: off'}
      className="glass group fixed right-4 z-[90] grid h-11 w-11 place-items-center rounded-full text-cream/90 transition-colors hover:text-gold"
      style={{ top: 'max(1rem, env(safe-area-inset-top))', right: 'max(1rem, env(safe-area-inset-right))' }}
    >
      {pulsing && <span aria-hidden className="absolute inset-0 animate-ping rounded-full border border-gold/50 motion-reduce:animate-none" />}
      {enabled ? (
        playing ? (
          <span aria-hidden className="flex h-4 items-end gap-[3px]">
            {[0, 0.25, 0.5, 0.15].map((d, i) => (
              <span key={i} className="block h-full w-[3px] origin-bottom animate-eq rounded-full bg-gold" style={{ animationDelay: `${d}s`, animationDuration: `${0.9 + i * 0.13}s` }} />
            ))}
          </span>
        ) : (
          <Volume2 size={18} aria-hidden />
        )
      ) : (
        <VolumeX size={18} aria-hidden />
      )}
    </button>
  )
}
