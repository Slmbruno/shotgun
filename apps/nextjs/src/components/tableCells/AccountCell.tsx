"use client"

import React, { useMemo } from "react"

import { useGetSeenWalletsQuery } from "@shotgun/hooks/account"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import UserAvatar from "~/app/traders/perps/_components/UserAvatar"

import { TraderStats, TraderType } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"
import FavoritesCell from "./FavoritesCell"

type Props = {
  data: TraderStats | Spot
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  const seenTraders = useGetSeenWalletsQuery(apiBaseUrl)

  const isPerp = "avg_volume" in data && "has_open_trade" in data

  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, {
    type: "number_buys" in data ? TraderType.SPOT : TraderType.PERPS,
  })

  const favoriteUser = useMemo(() => {
    return favoritesQuery.data?.find((t) => t.wallet === data.wallet_address)
  }, [data.wallet_address, favoritesQuery.data])

  return (
    <div className="relative flex items-center gap-3 truncate">
      <UserAvatar
        size={size}
        address={data.wallet_address}
        volume={isPerp ? data.avg_volume : data.avg_buy_amount}
        hasOpenTrade={isPerp ? data.has_open_trade : false}
      />

      <div
        className={cn("flex items-center gap-1 truncate", {
          "opacity-60": seenTraders.data?.wallets.includes(data.wallet_address),
        })}
      >
        {favoriteUser ? (
          <>
            {favoriteUser.name ? (
              <p className="text-primary-yellow truncate">{favoriteUser.name}</p>
            ) : (
              <Tooltip>
                <TooltipTrigger>
                  <p className="text-primary-yellow">{formatAddress(data.wallet_address, 3)}</p>
                </TooltipTrigger>
                <TooltipContent>Rename wallet</TooltipContent>
              </Tooltip>
            )}
          </>
        ) : (
          <p className="text-foreground-tertiary">{formatAddress(data.wallet_address, 3)}</p>
        )}
      </div>

      <FavoritesCell data={data} />
    </div>
  )
}

export default AccountCell
