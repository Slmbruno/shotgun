"use client"

import React from "react"

import UserAvatar from "~/app/traders/perps/_components/UserAvatar"

import { TraderStats, TraderType } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import TraderName from "../TraderName"
import CopyButton from "../ui/CopyButton"
import FavoritesCell from "./FavoritesCell"

type Props = {
  data: TraderStats | Spot
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  // const seenTraders = useGetSeenWalletsQuery(apiBaseUrl)

  const isPerp = "avg_volume" in data && "has_open_trade" in data

  return (
    <div className="relative flex items-center gap-2.5 truncate">
      <UserAvatar
        size={size}
        address={data.wallet_address}
        volume={isPerp ? data.avg_volume : data.avg_buy_amount}
        hasOpenTrade={isPerp ? data.has_open_trade : false}
        type={isPerp ? TraderType.PERPS : TraderType.SPOT}
      />

      <div
        className={cn("flex flex-col gap-0.5 truncate", {
          // "opacity-60": seenTraders.data?.wallets.includes(data.wallet_address),
        })}
      >
        <div className="flex items-center gap-1 truncate">
          <TraderName
            address={data.wallet_address}
            type={isPerp ? TraderType.PERPS : TraderType.SPOT}
            className="text-base font-medium"
          />
          <FavoritesCell data={data} />
        </div>

        <div className="flex items-center gap-1">
          <p className="text-foreground-tertiary">{formatAddress(data.wallet_address, 3)}</p>
          <CopyButton size={12} text={data.wallet_address} />
        </div>
      </div>
    </div>
  )
}

export default AccountCell
