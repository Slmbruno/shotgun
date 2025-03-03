import React from "react"
import { useParams } from "next/navigation"

import useSpotTraderParams from "../_hooks/useSpotTraderParams"
import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spot"
import { useCurrencyFormatter } from "~/hooks"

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

import { Tier, tierLabelMap } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"

const isDev = env.NEXT_PUBLIC_DEV_ENV === "true"

const chain = ChainKeys.SOLANA

const SpotTraderStats = () => {
  const { address } = useParams<{ address: string }>()

  const [{ tier }, setParams] = useSpotTraderParams()
  const { formatCurrency } = useCurrencyFormatter()

  const spotAddressStatsQuery = useSpotAddressStatsQuery(spotApiBaseUrl, { address, chain, tier })
  const spotUnrealizedStatsQuery = useSpotUnrealizedStatsQuery(spotApiBaseUrl, { address, chain })

  return (
    <>
      <div className="flex justify-between">
        <p className="font-semibold">Realised PnL</p>

        <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
          <SelectTrigger size="sm" className="lg:w-20">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier)
              .filter((tier) => tier === Tier.WEEK || tier === Tier.MONTH)
              .map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
      <div className="mb-4 mt-3 flex justify-between">
        <div className="flex gap-2">
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="text-3xl font-bold" value={spotAddressStatsQuery.data?.pnl} />
          )}

          <Badge
            className={cn("rounded-full", {
              ["bg-[#E34F52]/10 text-[#E34F52]"]: Number(spotAddressStatsQuery.data?.roi) < 0,
              ["bg-muted-foreground/10"]: Number(spotAddressStatsQuery.data?.roi) === 0,
              ["bg-[#60CA8B]/10 text-[#60CA8B]"]: Number(spotAddressStatsQuery.data?.roi) > 0,
            })}
          >
            ROI: <Cell className="font-bold" value={spotAddressStatsQuery.data?.roi} percentage />
          </Badge>
        </div>
      </div>
      <div className="flex justify-between">
        <div>
          <p className="text-muted-foreground">UNR PNL</p>

          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              className="font-bold"
              value={isDev ? spotUnrealizedStatsQuery.data?.unrealized_pnl : 12633}
            />
          )}
        </div>

        <div>
          <p className="text-muted-foreground">UNR ROI</p>

          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              percentage
              className="font-bold"
              value={
                isDev
                  ? spotUnrealizedStatsQuery.data?.unrealized_roi
                  : spotAddressStatsQuery.data?.roi
              }
            />
          )}
        </div>

        <div>
          <div>
            <p className="text-muted-foreground">TRADES</p>
            {spotAddressStatsQuery.isLoading ? (
              <Skeleton className="flex h-5 w-32" />
            ) : (
              <div className="flex items-end gap-2">
                <p className="font-bold">{Number(spotAddressStatsQuery.data?.total_trades)} </p>
                {isDev ? (
                  <p className="text-muted-foreground">
                    <span className="text-[#80C69A]">
                      {spotAddressStatsQuery.data?.number_buys}
                    </span>
                    {" / "}
                    <span className="text-[#E57070]">
                      {" "}
                      {spotAddressStatsQuery.data?.number_sells}
                    </span>
                  </p>
                ) : (
                  <p className="text-muted-foreground">
                    <span className="text-[#80C69A]">20</span>
                    {" / "}
                    <span className="text-[#E57070]">11</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="text-muted-foreground">WIN RATE</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={spotAddressStatsQuery.data?.win_rate} />
          )}
        </div>
      </div>
      <Separator className="my-4" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-muted-foreground">Last Trade</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{isDev ? getTimeDifference(spotAddressStatsQuery.data?.last_trade ?? 0) : "1d"}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Moonshots</p>

          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{isDev ? spotUnrealizedStatsQuery.data?.moonshots : 1}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Avg. Order</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{formatCurrency(isDev ? spotAddressStatsQuery.data?.avg_order : 4449.2)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Runtime</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {spotAddressStatsQuery.data ? (
                isDev ? (
                  getTimeDifference(spotAddressStatsQuery.data.runtime)
                ) : (
                  <span>13d</span>
                )
              ) : (
                <span className="text-muted-foreground">--/--</span>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Profit Rate</p>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(isDev ? spotAddressStatsQuery.data?.profit_rate : 40)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Followers</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{isDev ? "" : 2}</p>
          )}
        </div>
      </div>
    </>
  )
}

export default SpotTraderStats
