import React from "react"
import { createPortal } from "react-dom"

const InfoTooltipCloseAccount: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const [open, setOpen] = React.useState(false)
  const [pos, setPos] = React.useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const anchorRef = React.useRef<HTMLSpanElement>(null)
  const closeTimer = React.useRef<number | null>(null)

  const openNow = () => {
    setOpen(true)
    // compute position after it's open
    requestAnimationFrame(() => {
      const r = anchorRef.current?.getBoundingClientRect()
      if (!r) return
      const margin = 8
      const maxWidth = 520
      const safeLeft = Math.min(window.innerWidth - maxWidth - margin, Math.max(margin, r.left))
      setPos({ top: r.bottom + margin, left: safeLeft })
    })
  }

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }
  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current)
  }

  // Reposition on resize/scroll while open
  React.useEffect(() => {
    if (!open) return
    const onChange = () => {
      const r = anchorRef.current?.getBoundingClientRect()
      if (!r) return
      const margin = 8
      const maxWidth = 520
      const safeLeft = Math.min(window.innerWidth - maxWidth - margin, Math.max(margin, r.left))
      setPos({ top: r.bottom + margin, left: safeLeft })
    }
    window.addEventListener("resize", onChange)
    window.addEventListener("scroll", onChange, true)
    return () => {
      window.removeEventListener("resize", onChange)
      window.removeEventListener("scroll", onChange, true)
    }
  }, [open])

  return (
    <>
      <span
        ref={anchorRef}
        tabIndex={0}
        aria-label="More info"
        onMouseEnter={openNow}
        onFocus={openNow}
        onMouseLeave={scheduleClose}
        onBlur={scheduleClose}
        onClick={() => (open ? setOpen(false) : openNow())}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 18,
          height: 18,
          borderRadius: 999,
          border: `1px solid ${accent}`,
          marginLeft: 8,
          cursor: "pointer",
          userSelect: "none",
          fontSize: 12,
          lineHeight: "18px",
          color: accent,
        }}
      >
        i
      </span>

      {open &&
        createPortal(
          <div
            role="tooltip"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              zIndex: 9999,
              background: "rgba(17,24,39,0.98)", // dark
              color: "#e5e7eb",
              border: "1px solid rgba(229,231,235,0.15)",
              padding: "12px 14px",
              borderRadius: 10,
              minWidth: 360,
              maxWidth: 520,
              boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
              lineHeight: 1.35,
              fontSize: 14,
            }}
          >
            {/* little arrow */}
            <div
              style={{
                position: "absolute",
                top: -6,
                left: 12,
                width: 10,
                height: 10,
                background: "rgba(17,24,39,0.98)",
                borderLeft: "1px solid rgba(229,231,235,0.15)",
                borderTop: "1px solid rgba(229,231,235,0.15)",
                transform: "rotate(45deg)",
              }}
            />
            <div style={{ position: "relative" }}>{text}</div>
          </div>,
          document.body
        )}
    </>
  )
}
export default InfoTooltipCloseAccount
