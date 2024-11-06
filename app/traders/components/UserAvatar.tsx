import React from "react"
import { User } from "lucide-react"
import Identicon from "react-identicons"

import { useIsDesktop } from "~/hooks"

import { useSettingsStore } from "~/stores"
import { cn } from "~/utils"

type Props = {
  address: string
  hasOpenTrade: boolean
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, size }: Props) => {
  const isDesktop = useIsDesktop()

  const isMyWalet = useSettingsStore((s) => s.wallet?.address === address)

  const finalSize = size ?? (isDesktop ? 32 : 20)

  return (
    <div className="relative grid" style={{ width: finalSize, height: finalSize }}>
      <div
        style={{ width: finalSize, height: finalSize }}
        className={cn(
          "grid shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3",
          { "bg-primary": isMyWalet }
        )}
      >
        {isMyWalet ? (
          <User size={finalSize / 2} className="stroke-background" />
        ) : (
          <Identicon string={address} size={finalSize} />
        )}

        {hasOpenTrade && (
          <div
            style={{ width: finalSize / 3, height: finalSize / 3 }}
            className="absolute right-0 top-0 size-3 rounded-full border border-border bg-profit-light"
          />
        )}
      </div>
    </div>
  )
}

export default UserAvatar
