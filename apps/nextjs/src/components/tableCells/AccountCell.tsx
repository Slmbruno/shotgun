"use client"

import React from "react"

import { useGetSeenWalletsQuery } from "@shotgun/hooks/account"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"

import { TraderStats } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import CopyButton from "../ui/CopyButton"

type Props = {
  data: TraderStats | Spot
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  const seenTraders = useGetSeenWalletsQuery(apiBaseUrl)

  const isPerp = "avg_volume" in data && "has_open_trade" in data

  return (
    <div className="relative flex items-center gap-2">
      <UserAvatar
        size={size}
        address={data.wallet_address}
        volume={isPerp ? data.avg_volume : data.avg_order}
        hasOpenTrade={isPerp ? data.has_open_trade : false}
      />

      <div
        className={cn("flex items-center gap-1", {
          "opacity-60": seenTraders.data?.wallets.includes(data.wallet_address),
        })}
      >
        <p className="text-muted-foreground">{formatAddress(data.wallet_address, 3)}</p>
        <CopyButton text={data.wallet_address} size={12} />
      </div>
    </div>
  )
}

export default AccountCell
