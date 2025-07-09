import React from "react"
import Image from "next/image"
import { Wallet } from "lucide-react"

import { cn } from "@shotgun/utils"

export function generateColorFromText(text: string): string {
  let hash = 0

  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash)
  }

  return `#${(hash & 0x00ffffff).toString(16).padStart(6, "0")}`
}

type Props = {
  string: string
  size?: number
  className?: string
  simple?: boolean
  hyperliquid?: boolean
}

const Identicon = ({
  string,
  size = 28,
  className,
  simple = false,
  hyperliquid = false,
}: Props) => {
  const color = generateColorFromText(string)

  if (simple) {
    return <Wallet size={size} stroke={color} className={cn("shrink-0", className)} />
  }

  return (
    <div
      style={{ height: size, width: size, color: color }}
      className={cn("relative grid place-content-center rounded border", className)}
    >
      <div style={{ height: size, width: size, backgroundColor: color, opacity: 0.1 }} />

      <Wallet size={size / 2} className="absolute-center z-10" />

      {hyperliquid && (
        <Image
          src="/protocols/HYPERLIQUID-logo.png"
          alt="Hyperliquid"
          width={size / 2}
          height={size / 2}
          style={{
            right: -size / 6,
            bottom: -size / 6,
          }}
          className="absolute rounded-full border"
        />
      )}
    </div>
  )
  // return (
  //   <div
  //     className={cn("relative shrink-0 rounded-full", className)}
  //     style={{ height: size, width: size, backgroundColor: color }}
  //   >
  //     <div className="bg-opacity-20 size-full rounded-full bg-linear-to-b from-white/0 to-white/20 bg-blend-screen" />
  //   </div>
  // )
}

export default Identicon
