"use client"

import React from "react"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"

import { TraderStats } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { getTraderTag } from "~/app/(traders)/perps/[address]/utils"
import CopyButton from "../ui/CopyButton"

type Props = {
  data: TraderStats
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  // const ownerAddress = useAccountStore((s) => s.wallet?.address)
  // const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)

  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} size={size} />

      <div className="flex items-center gap-1 lg:gap-2">
        <p
          className={cn({
            // "text-[#84709C]":
            //   lastSeenTraders[data.wallet_address] && data.wallet_address !== ownerAddress,
          })}
        >
          {formatAddress(data.wallet_address, 3)}
        </p>

        <p>{getTraderTag(data.avg_volume)}</p>

        <CopyButton text={data.wallet_address} size={12} />
      </div>

      {/* {lastSeen[data.wallet_address] && (
          <p className="text-primary">Last seen {getEllapsedTime(lastSeen[data.wallet_address])}</p>
        )} */}
    </div>
  )
}

export default AccountCell
