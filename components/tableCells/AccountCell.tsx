"use client"

import React from "react"

import UserAvatar from "~/app/traders/components/UserAvatar"

import { getTraderTag } from "~/app/traders/[traderAddress]/utils"
import { useAccountStore } from "~/stores"
import { cn } from "~/utils"
import { TraderStats } from "../../types"
import { formatAddress } from "../../utils/format"
import CopyButton from "../ui/CopyButton"

type Props = {
  data: TraderStats
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  const ownerAddress = useAccountStore((s) => s.wallet?.address)
  const lastSeenTraders = useAccountStore((s) => s.lastSeenTraders)

  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} size={size} />

      <div className="flex items-center gap-1 lg:gap-2">
        <p
          className={cn({
            "text-[#84709C]":
              lastSeenTraders[data.wallet_address] && data.wallet_address !== ownerAddress,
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
