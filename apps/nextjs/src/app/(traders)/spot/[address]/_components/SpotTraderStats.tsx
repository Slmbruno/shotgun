import React from "react"

import useSpotAddressQueryState from "../_hooks/useSpotAddressQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useFollowersCountQuery } from "@shotgun/hooks/favorites"
import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spot"
import useSpotAvailableTiersQuery from "node_modules/@shotgun/hooks/src/spot/useSpotAvailableTiersQuery"

import { Card, CardContent } from "~/components/Card"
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

import { SpotTier, spotTierLabelMap, TraderType } from "@shotgun/types"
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
    <Card className="size-full">
      <CardContent className="size-full">
        <div
          className={cn("absolute -top-px left-6 z-20 h-0.5 w-1/3", {
            "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
              Number(statsQuery.data?.roi) > 0,
            "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
              Number(statsQuery.data?.roi) < 0,
          })}
        />
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/20": Number(statsQuery.data?.roi) > 0,
            "bg-destructive/20": Number(statsQuery.data?.roi) < 0,
          })}
        />

        <div className="mb-3 flex justify-between">
          <p className="text-base font-medium">Realised PnL</p>

          <Select
            defaultValue={tier}
            disabled={availableTiers.isLoading}
            onValueChange={(val) => setParams({ tier: val as SpotTier })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Tier" />
            </SelectTrigger>

            <SelectContent align="end">
              {Object.values(SpotTier).map((entry) => (
                <SelectItem
                  key={entry}
                  value={entry}
                  disabled={!availableTiers.data?.includes(entry)}
                >
                  {spotTierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-between gap-4">
          <div className="flex w-full flex-col gap-2">
            {statsQuery.isLoading ? (
              <Skeleton className="flex h-8 w-32" />
            ) : (
              <Cell
                value={statsQuery.data?.pnl}
                className="text-3xl font-semibold! drop-shadow-[0px_0px_6px_#BCFF9E33]"
              />
            )}

            <Badge
              size="sm"
              className="w-fit text-base font-semibold"
              variant={Number(statsQuery.data?.roi) < 0 ? "destructive" : "positive"}
            >
              ROI: <Cell value={statsQuery.data?.roi} percentage />
            </Badge>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex">
          <div className="flex flex-1 flex-col gap-2.5">
            <div className="flex-1">
              <p className="text-muted-foreground text-xs">Unr. PnL</p>
              <div className="flex items-center gap-2">
                {unrStatsQuery.isLoading ? (
                  <Skeleton className="flex h-4 w-32" />
                ) : (
                  <Cell value={unrStatsQuery.data?.unrealized_pnl} />
                )}

                <p className="text-muted-foreground text-xs">
                  (
                  {unrStatsQuery.isLoading ? (
                    <Skeleton className="flex h-4 w-32" />
                  ) : (
                    <Cell percentage value={unrStatsQuery.data?.unrealized_roi} />
                  )}
                  )
                </p>
              </div>
            </div>

            <div>
              <div>
                <p className="text-muted-foreground text-xs">Trades</p>
                {statsQuery.isLoading ? (
                  <Skeleton className="flex h-4 w-32" />
                ) : (
                  <div className="flex items-end">
                    <p className="pr-2">{Number(statsQuery.data?.total_trades)} </p>
                    <p className="text-xxs text-muted-foreground">
                      <span className="text-positive-foreground">
                        {statsQuery.data?.number_buys}
                      </span>
                      {" / "}
                      <span className="text-destructive-foreground">
                        {" "}
                        {statsQuery.data?.number_sells}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="text-muted-foreground text-xs">Win Rate</p>

              {statsQuery.isLoading ? (
                <Skeleton className="flex h-4 w-32" />
              ) : (
                <Cell
                  percentage
                  colorCoded={false}
                  className="font-semibold"
                  value={statsQuery.data?.win_rate}
                />
              )}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Last Trade</p>

              {statsQuery.isLoading ? (
                <Skeleton className="flex h-4 w-full" />
              ) : (
                <p className="font-semibold">
                  {getTimeDifference(statsQuery.data?.last_trade ?? 0)}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Moonshots</p>

              {unrStatsQuery.isLoading ? (
                <Skeleton className="flex h-4 w-full" />
              ) : (
                <p className="font-semibold">{unrStatsQuery.data?.moonshots}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Avg. Order</p>

              {statsQuery.isLoading ? (
                <Skeleton className="flex h-4 w-full" />
              ) : (
                <p className="font-semibold">{formatCurrency(statsQuery.data?.avg_order ?? 0)}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Runtime</p>

              {statsQuery.isLoading ? (
                <Skeleton className="flex h-4 w-full" />
              ) : (
                <p className="font-semibold">
                  {statsQuery.data ? (
                    getTimeDifference(statsQuery.data.runtime)
                  ) : (
                    <span>--/--</span>
                  )}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Profit Rate</p>
              {statsQuery.isLoading ? (
                <Skeleton className="h-4 w-14" />
              ) : (
                <p className="font-semibold">{formatPercentage(statsQuery.data?.profit_rate)}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
              <p className="text-muted-foreground text-xs">Followers</p>

              {followersQuery.isLoading ? (
                <Skeleton className="h-4 w-14" />
              ) : (
                <p className="font-semibold">{followersQuery.data?.count}</p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default SpotTraderStats
