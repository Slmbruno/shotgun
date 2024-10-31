import React from "react"
import { User } from "lucide-react"
import Identicon from "react-identicons"

import { useIsDesktop } from "~/hooks"

import { useSettingsStore } from "~/stores"
import { cn } from "~/utils"

type Props = {
  address: string
  hasOpenTrade: boolean
}
const UserAvatar = ({ address, hasOpenTrade }: Props) => {
  const wallet = useSettingsStore((s) => s.wallet)

  const isMyWalet = wallet?.address === address

  const isDesktop = useIsDesktop()
  return (
    <div className="relative grid size-5 lg:size-8">
      <div
        className={cn(
          "grid size-5 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3 lg:size-8",
          { "bg-primary": isMyWalet }
        )}
      >
        {isMyWalet ? (
          <User size={16} className="stroke-background" />
        ) : (
          <Identicon string={address} size={isDesktop ? 32 : 20} />
        )}

        {hasOpenTrade && (
          <div className="absolute right-0 top-0 size-3 rounded-full border border-border bg-profit-light" />
        )}
      </div>
    </div>
  )
}

export default UserAvatar
