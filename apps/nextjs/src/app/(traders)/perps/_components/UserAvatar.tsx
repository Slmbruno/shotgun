import React from "react"
import Image from "next/image"
import { User } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

function getPerpsTag(vol: number) {
  if (vol > 500_000) {
    return "/trader-tag/Whale.png"
  } else if (vol > 100_000) {
    return "/trader-tag/Shark.png"
  }

  return "/trader-tag/Fish.png"
}

type Props = {
  address: string
  hasOpenTrade: boolean
  volume: number
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, volume, size = 18 }: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const isMyWallet = activeWallets.includes(address)

  return (
    <div
      className="bg-foreground/[0.02] border-border relative grid shrink-0 place-content-center rounded-full border"
      style={{ width: size, height: size }}
    >
      {isMyWallet ? (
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
