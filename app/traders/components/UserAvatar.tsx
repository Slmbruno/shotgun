import React from "react"
import { User } from "lucide-react"

import { useIsDesktop } from "~/hooks"

import { useAccountStore } from "~/stores"
import { cn } from "~/utils"

type Props = {
  address: string
  hasOpenTrade: boolean
  size?: number
}

const generateColorFromText = (text: string): string => {
  // Hash the text to a number
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash)
  }

  // Convert the hash to a color code
  const color =
    `#${((hash >> 24) & 0xff).toString(16).padStart(2, "0")}${((hash >> 16) & 0xff).toString(16).padStart(2, "0")}${((hash >> 8) & 0xff).toString(16).padStart(2, "0")}`.slice(
      0,
      7
    )

  // Ensure the color is valid
  return color || "#000000"
}

const UserAvatar = ({ address, hasOpenTrade, size }: Props) => {
  const isDesktop = useIsDesktop()
  const color = generateColorFromText(address) // Generate color based on the address

  const isMyWalet = useAccountStore((s) => s.wallet?.address === address)

  const finalSize = size ?? (isDesktop ? 32 : 20)

  return (
    <div className="relative grid" style={{ width: finalSize, height: finalSize }}>
      <div
        style={{ width: finalSize, height: finalSize }}
        className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full", {
          "bg-primary": isMyWalet,
        })}
      >
        {isMyWalet ? (
          <User size={finalSize / 2} className="stroke-background" />
        ) : (
          <div
            style={{ height: 28, width: 28, backgroundColor: color }}
            className="relative rounded-full"
          >
            <div className="size-full rounded-full bg-opacity-20 bg-gradient-to-b from-white/0 to-white/20 bg-blend-screen" />
          </div>
        )}

        {hasOpenTrade && (
          <div
            style={{ width: finalSize / 3, height: finalSize / 3 }}
            className="absolute right-0 top-0 rounded-full bg-[#60CA8B]"
          />
        )}
      </div>
    </div>
  )
}

export default UserAvatar
