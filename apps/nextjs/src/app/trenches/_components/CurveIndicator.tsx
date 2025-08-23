import React, { useId } from "react"

type Props = {
  colors: string[]
  percent: number
  size?: number
  borderSize?: number
  opacity?: number
}

const CurveIndicator = ({ size = 16, borderSize = 1, colors, percent, opacity = 1 }: Props) => {
  const gradientId = useId()

  const radius = size / 2 - borderSize / 2
  const circumference = 2 * Math.PI * radius
  const progress = (percent / 100) * circumference

  return (
    <svg
      className="size-full -rotate-90"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
      viewBox={`0 0 ${size} ${size}`}
      opacity={opacity}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Circle */}
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
      </defs>

      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        className="text-border stroke-current"
        strokeWidth={borderSize}
      />

      {/* Progress Circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth={borderSize}
        strokeDasharray={`${progress} ${circumference}`}
        strokeLinecap="inherit"
        style={{
          transition: "stroke-dasharray 1s cubic-bezier(0.25, 0.1, 0.25, 1)",
        }}
      />
    </svg>
  )
}

export default React.memo(CurveIndicator)
