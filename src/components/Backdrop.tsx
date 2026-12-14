type BackdropProps = {
  /** Landing is softer and wider; workspace reads as a desktop wallpaper. */
  variant?: 'landing' | 'workspace'
}

/**
 * Ambient atmosphere shared by both experiences: deep black with subtle dark
 * crimson radial gradients, a masked grid, a soft vignette and a film grain.
 */
export default function Backdrop({ variant = 'landing' }: BackdropProps) {
  const isLanding = variant === 'landing'

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-void" />

      {/* Primary crimson bloom */}
      <div
        className={`absolute top-[-28%] left-1/2 h-[64vmax] w-[64vmax] -translate-x-1/2 rounded-full blur-[140px] ${
          isLanding ? 'animate-drift-a' : 'animate-drift-c'
        }`}
        style={{
          background:
            'radial-gradient(circle at center, rgba(200,16,46,0.30), rgba(200,16,46,0) 68%)',
        }}
      />

      {/* Bright red secondary bloom */}
      <div
        className="animate-drift-b absolute top-[28%] left-[-18%] h-[48vmax] w-[48vmax] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255,48,48,0.16), rgba(255,48,48,0) 70%)',
        }}
      />

      {/* Deep dark-red base bloom */}
      <div
        className="animate-drift-c absolute bottom-[-26%] right-[-16%] h-[54vmax] w-[54vmax] rounded-full blur-[150px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(92,7,21,0.42), rgba(92,7,21,0) 70%)',
        }}
      />

      {/* Masked grid */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isLanding ? 0.15 : 0.22,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.055) 1px, transparent 1px)',
          backgroundSize: isLanding ? '72px 72px' : '96px 96px',
          maskImage:
            'radial-gradient(ellipse 92% 72% at 50% 42%, #000 0%, transparent 82%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 72% at 50% 42%, #000 0%, transparent 82%)',
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 124% 92% at 50% 50%, transparent 38%, rgba(4,4,4,0.82) 100%)',
        }}
      />

      <div className="grain-layer absolute inset-0" />
    </div>
  )
}
