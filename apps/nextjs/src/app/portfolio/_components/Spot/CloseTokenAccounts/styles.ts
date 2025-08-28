import React from "react"

export const level = (nmrClosableAccounts: number) =>
  nmrClosableAccounts > 20 ? "red" : nmrClosableAccounts >= 10 ? "yellow" : "green"

export const palette = {
  green: { bg: "rgba(34,197,94,0.15)", bd: "rgba(34,197,94,0.6)" },
  yellow: { bg: "rgba(234,179,8,0.15)", bd: "rgba(234,179,8,0.6)" },
  red: { bg: "rgba(239,68,68,0.15)", bd: "rgba(239,68,68,0.6)" },
}
export const boxStyle = (nmrClosableAccounts: number): React.CSSProperties => ({
  backgroundColor: palette[level(nmrClosableAccounts)].bg,
  border: `1px solid ${palette[level(nmrClosableAccounts)].bd}`,
  color: "#e5e7eb",
  padding: "14px 16px",
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  gap: 12,
  fontSize: 14,
  width: "100%", // bigger, readable
  minHeight: 56,
})

export const badgeStyle = (nmrClosableAccounts: number): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 26,
  height: 26,
  padding: "0 10px",
  borderRadius: 999,
  border: `1px solid ${palette[level(nmrClosableAccounts)].bd}`,
  backgroundColor: palette[level(nmrClosableAccounts)].bg,
  fontWeight: 600,
})

export const titleRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontWeight: 700,
}

export const ctaStyle: React.CSSProperties = {
  marginLeft: "auto",
  fontWeight: 600,
  whiteSpace: "nowrap",
}

const accent = "rgba(34,197,94,0.6)"

export const closeButtonStyle: React.CSSProperties = {
  border: `1px solid ${accent}`,
  background: accent,
  color: "#e5e7eb",
  borderRadius: 999,
  padding: "6px 12px",
  fontWeight: 600,
  cursor: "click",
  whiteSpace: "nowrap",
  transition: "transform 120ms ease",
}
