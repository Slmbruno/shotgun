"use client"

import React from "react"

import { useGetSeenWalletsQuery } from "@shotgun/hooks/account"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"

import { TraderStats } from "@shotgun/types"
import { cn, getPerpsTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { shotgunApiBaseUrl } from "~/constants"
import CopyButton from "../ui/CopyButton"

type Props = {
  data: TraderStats
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  const seenTraders = useGetSeenWalletsQuery(shotgunApiBaseUrl)

  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} size={size} />

      <div className="flex items-center gap-1 lg:gap-2">
        <p
          className={cn({
            "text-muted-foreground": seenTraders.data?.wallets.includes(data.wallet_address),
          })}
        >
          {formatAddress(data.wallet_address, 3)}
        </p>
        <p>{getPerpsTag(data.avg_volume)}</p>
        <CopyButton text={data.wallet_address} size={12} />
      </div>
    </div>
  )
}

export default AccountCell
