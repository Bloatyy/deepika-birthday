import Starfield from './Starfield'

/** The fixed, ever-present night sky behind the whole birthday journey. */
export default function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_-10%,#86275f_0%,#4d1239_42%,#2b0b20_100%)]" />
      <Starfield density={0.75} dust={18} />
      <div className="absolute -left-[20%] -top-[10%] h-[80vmax] w-[80vmax] md:animate-drift bg-[radial-gradient(circle,rgba(255,130,185,0.13),transparent_62%)]" />
      <div className="absolute -bottom-[25%] -right-[20%] h-[85vmax] w-[85vmax] md:animate-drift bg-[radial-gradient(circle,rgba(255,158,196,0.12),transparent_62%)] [animation-delay:-9s]" />
      <div className="vignette absolute inset-0" />
    </div>
  )
}
