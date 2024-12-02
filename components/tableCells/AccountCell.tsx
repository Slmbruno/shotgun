"use client"

import React from "react"

import UserAvatar from "~/app/traders/components/UserAvatar"

import { getTraderTag } from "~/app/traders/[traderAddress]/utils"
import { useAccountStore } from "~/stores"
import { TraderStats } from "../../types"
import { getEllapsedTime } from "../../utils"
import { formatAddress } from "../../utils/format"
import CopyButton from "../ui/CopyButton"

type Props = {
  data: TraderStats
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} size={size} />

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1 lg:gap-2">
          <p className="underline">{formatAddress(data.wallet_address, 3)}</p>

          {getTraderTag(data.avg_volume)}

          <CopyButton text={data.wallet_address} size={12} />
        </div>

        {lastSeen[data.wallet_address] && (
          <p className="text-primary">Last seen {getEllapsedTime(lastSeen[data.wallet_address])}</p>
        )}
      </div>
    </div>
  )
}

export default AccountCell
