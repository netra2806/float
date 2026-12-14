import type { ReactNode } from 'react'

type BrowserWindowProps = {
  title?: string
  /** Adds a crimson rim glow — used for accent windows. */
  glow?: boolean
  className?: string
  bodyClassName?: string
  children?: ReactNode
}

/**
 * The core visual primitive of FLOAT: a floating translucent browser window.
 * Later phases will wrap this in a draggable, focusable window shell.
 */
export default function BrowserWindow({
  title,
  glow = false,
  className = '',
  bodyClassName = '',
  children,
}: BrowserWindowProps) {
  return (
    <div
      className={`glass-panel relative overflow-hidden rounded-xl ${className}`}
    >
      {glow ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl"
          style={{
            background:
              'linear-gradient(160deg, rgba(200,16,46,0.24), rgba(200,16,46,0) 58%)',
          }}
        />
      ) : null}

      {/* Window chrome */}
      <div className="relative flex items-center gap-1.5 border-b border-accent/15 bg-white/[0.035] px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#c8102e]/70" />
        <span className="h-2 w-2 rounded-full bg-[#febc2e]/70" />
        <span className="h-2 w-2 rounded-full bg-[#28c840]/70" />
        {title ? (
          <span className="ml-2 truncate text-[10px] font-medium uppercase tracking-[0.2em] text-white/35">
            {title}
          </span>
        ) : null}
      </div>

      <div className={`relative ${bodyClassName}`}>{children}</div>
    </div>
  )
}
