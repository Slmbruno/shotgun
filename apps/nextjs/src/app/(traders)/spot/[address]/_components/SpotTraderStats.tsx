import React from "react"

import useSpotAddressQueryState from "../_hooks/useSpotAddressQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useFollowersCountQuery } from "@shotgun/hooks/favorites"
import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spot"
import useSpotAvailableTiersQuery from "node_modules/@shotgun/hooks/src/spot/useSpotAvailableTiersQuery"

import { Cell } from "~/components/tableCells"
import { Separator, Skeleton } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Tier, tierLabelMap, TraderType } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { apiBaseUrl, spotApiBaseUrl } from "~/constants"

const SpotTraderStats = ({ address }: { address: string }) => {
  const [{ tier }, setParams] = useSpotAddressQueryState()

  const { formatCurrency } = useCurrencyFormatter()

  const availableTiers = useSpotAvailableTiersQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
  })

  const statsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
    tier,
  })

  const unrStatsQuery = useSpotUnrealizedStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
    tier,
  })

  const followersQuery = useFollowersCountQuery(apiBaseUrl, {
    type: TraderType.SPOT,
    wallet: address,
  })

  return (
    <>
      <div className="flex justify-between">
        <p className="font-semibold">Realised PnL</p>

        <Select
          disabled={availableTiers.isLoading}
          defaultValue={tier}
          onValueChange={(val) => setParams({ tier: val as Tier })}
        >
          <SelectTrigger size="sm" className="lg:w-20">
            <SelectValue placeholder="Tier" />
          </SelectTrigger>
          <SelectContent>
            {availableTiers.data?.map((entry) => (
              <SelectItem key={entry} value={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-4 mt-3 flex justify-between">
        <div className="flex gap-2">
          {statsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="text-3xl font-bold" value={statsQuery.data?.pnl} />
          )}

          <Badge
            className={cn("rounded-full", {
              ["bg-[#E34F52]/10 text-[#E34F52]"]: Number(statsQuery.data?.roi) < 0,
              ["bg-muted-foreground/10"]: Number(statsQuery.data?.roi) === 0,
              ["bg-[#60CA8B]/10 text-[#60CA8B]"]: Number(statsQuery.data?.roi) > 0,
            })}
          >
            ROI: <Cell className="font-bold" value={statsQuery.data?.roi} percentage />
          </Badge>
        </div>
      </div>
      <div className="flex justify-between">
        <div>
          <p className="text-muted-foreground">UNR PNL</p>

          {unrStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="font-bold" value={unrStatsQuery.data?.unrealized_pnl} />
          )}
        </div>

        <div>
          <p className="text-muted-foreground">UNR ROI</p>

          {unrStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={unrStatsQuery.data?.unrealized_roi} />
          )}
        </div>

        <div>
          <div>
            <p className="text-muted-foreground">TRADES</p>
            {statsQuery.isLoading ? (
              <Skeleton className="flex h-5 w-32" />
            ) : (
              <div className="flex items-end">
                <p className="pr-2 font-bold">{Number(statsQuery.data?.total_trades)} </p>(
                <p className="text-muted-foreground">
                  <span className="text-[#80C69A]">{statsQuery.data?.number_buys}</span>
                  {" / "}
                  <span className="text-[#E57070]"> {statsQuery.data?.number_sells}</span>
                </p>
                )
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="text-muted-foreground">WIN RATE</p>

          {statsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={statsQuery.data?.win_rate} />
          )}
        </div>
      </div>
      <Separator className="my-4" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-muted-foreground">Last Trade</p>

          {statsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{getTimeDifference(statsQuery.data?.last_trade ?? 0)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Moonshots</p>

          {unrStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{unrStatsQuery.data?.moonshots}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Avg. Order</p>

          {statsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{formatCurrency(statsQuery.data?.avg_order ?? 0)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Runtime</p>

          {statsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {statsQuery.data ? (
                getTimeDifference(statsQuery.data.runtime)
              ) : (
                <span className="text-muted-foreground">--/--</span>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Profit Rate</p>
          {statsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(statsQuery.data?.profit_rate)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Followers</p>

          {followersQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{followersQuery.data?.count}</p>
          )}
        </div>
      </div>
    </>
  )
}

export default SpotTraderStats
