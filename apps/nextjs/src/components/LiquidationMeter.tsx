import React from "react"

interface LiquidationMeterProps {
  percentage: number // Percentage to determine pointer position (1-100)
  size?: number // Optional size prop to adjust SVG size
}

const RED = "var(--destructive)"
const YELLOW = "var(--alert)"
const GREEN = "var(--positive)"

// Function to get different SVG path shapes based on percentage
const getPointerPath = (percentage: number) => {
  if (percentage > 66) {
    return {
      path: "M17.995 15.531l-5.055 2.882a1.65 1.65 0 11-.76-3.082l5.815.2z",
      color: GREEN,
    }
  } else if (percentage > 33) {
    return {
      path: "M12 10.87l1.587 5.597a1.65 1.65 0 11-3.174 0L12 10.87z",
      color: YELLOW,
    }
  } else {
    return {
      path: "M6.001 15.85l5.818-.085a1.65 1.65 0 11-.822 3.066l-4.996-2.982z",
      color: RED,
    }
  }
}

const LiquidationMeter: React.FC<LiquidationMeterProps> = ({ percentage, size = 20 }) => {
  // Constrain percentage between 0 and 100
  const boundedPercentage = Math.min(100, Math.max(0, percentage))

  // Get the appropriate pointer shape and color for the percentage
  const { path: pointerPath, color: pointerColor } = getPointerPath(boundedPercentage)

  // Set opacity for each segment based on the percentage
  const redOpacity = boundedPercentage <= 33 ? 1 : 0.1
  const yellowOpacity = boundedPercentage > 33 && boundedPercentage <= 66 ? 1 : 0.1
  const greenOpacity = boundedPercentage > 66 ? 1 : 0.1

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="shrink-0"
    >
      {/* Red Segment */}
      <path
        fill={RED}
        opacity={redOpacity}
        d="M6.776 10.08C4.808 11.69 3.542 14.2 3.542 17.02c0 1.026-.793 1.858-1.771 1.858-.978 0-1.771-.832-1.771-1.858 0-4.197 1.97-7.91 4.993-10.179l1.783 3.24z"
      ></path>

      {/* Yellow Segment */}
      <path
        fill={YELLOW}
        opacity={yellowOpacity}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.102 9.395a8.041 8.041 0 00-8.364 0L5.966 6.176a11.44 11.44 0 015.954-1.669c2.169 0 4.202.607 5.954 1.67l-1.772 3.218z"
      ></path>

      {/* Green Segment */}
      <path
        fill={GREEN}
        opacity={greenOpacity}
        d="M20.296 17.018c0-2.82-1.265-5.33-3.233-6.938l1.782-3.24c3.023 2.269 4.993 5.982 4.993 10.178 0 1.026-.793 1.858-1.77 1.858-.979 0-1.772-.832-1.772-1.858z"
      ></path>

      {/* Dynamic Pointer */}
      <path d={pointerPath} fill={pointerColor}></path>
    </svg>
  )
}

export default LiquidationMeter
