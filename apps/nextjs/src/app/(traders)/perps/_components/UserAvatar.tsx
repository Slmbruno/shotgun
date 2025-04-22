import React from "react"
import Image from "next/image"
import { User } from "lucide-react"

import { getPerpsTag } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  address: string
  hasOpenTrade: boolean
  volume: number
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, volume, size = 18 }: Props) => {
  const isMyWalet = useAccountStore((s) => s.wallet?.address === address)

  return (
    <div
      className="bg-foreground/[0.02] border-border relative grid shrink-0 place-content-center rounded-full border"
      style={{ width: size, height: size }}
    >
      {isMyWalet ? (
        <User size={size / 2} className="stroke-background" />
      ) : (
        <Image
          alt=""
          width={size / 2}
          height={size / 2}
          src={getPerpsTag(volume)}
          className="drop-shadow-[0px_0px_6px_#76D1FC80]" //TODO: add different color for different tiers
        />
      )}

      {hasOpenTrade && (
        <div
          style={{ width: size / 3, height: size / 3 }}
          className="bg-positive-foreground absolute top-0 right-0 shrink-0 rounded-full"
        />
      )}
    </div>
  )
}

export default UserAvatar
