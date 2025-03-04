import React from "react"
import { User } from "lucide-react"

import Identicon from "~/components/Identicon"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

type Props = {
  address: string
  hasOpenTrade: boolean
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, size }: Props) => {
  const isDesktop = useIsDesktop()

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
          <Identicon size={size} string={address} />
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
