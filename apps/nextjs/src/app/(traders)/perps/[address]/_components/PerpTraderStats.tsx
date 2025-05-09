import React from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useFollowersCountQuery } from "@shotgun/hooks/favorites"
import { usePerpsAvailableTiersQuery, useTierStatsQuery } from "@shotgun/hooks/perps"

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

import { Tier, tierLabelMap, TraderType } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { apiBaseUrl, perpsApiBaseUrl } from "~/constants"
import PnLTimeSeries from "./PnLTimeSeries"

const PerpTraderStats = () => {
  const [{ protocol, tier }, setParams] = usePerpTraderParams()

  const { address } = useParams<{ address: string }>()

  const { formatCurrency } = useCurrencyFormatter()

  const availableTiers = usePerpsAvailableTiersQuery(perpsApiBaseUrl, {
    address,
    protocol,
  })

  const tierStatsQuery = useTierStatsQuery(perpsApiBaseUrl, { address, protocol, tier })
  const followersQuery = useFollowersCountQuery(apiBaseUrl, {
    type: TraderType.PERPS,
    wallet: address,
  })

  //TODO
  const Wrapper = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-4 text-xs whitespace-nowrap">
      <p className="text-muted-foreground whitespace-nowrap">{title}</p>
      <p>{tierStatsQuery.isLoading ? <Skeleton className="flex h-4 w-full" /> : children}</p>
    </div>
  )

  return (
    <Card className="size-full">
      <CardContent className="relative size-full">
        <div
          className={cn("absolute -top-px left-6 z-20 h-0.5 w-1/3", {
            "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
              Number(tierStatsQuery.data?.roi) > 0,
            "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
              Number(tierStatsQuery.data?.roi) < 0,
          })}
        />
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/20": Number(tierStatsQuery.data?.roi) > 0,
            "bg-destructive/20": Number(tierStatsQuery.data?.roi) < 0,
          })}
        />

        <div className="flex justify-between">
          <p className="font-medium">PnL</p>

          <Select
            defaultValue={tier}
            disabled={availableTiers.isLoading}
            onValueChange={(val) => setParams({ tier: val as Tier })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Tier" />
            </SelectTrigger>
            <SelectContent align="end">
              {Object.values(Tier).map((entry) => (
                <SelectItem
                  key={entry}
                  value={entry}
                  disabled={!availableTiers.data?.includes(entry)}
                >
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 mb-3 flex justify-between">
          <div className="flex items-center gap-2">
            {tierStatsQuery.isLoading ? (
              <Skeleton className="flex h-8 w-32" />
            ) : (
              <Cell
                value={tierStatsQuery.data?.pnl}
                className="text-2xl font-medium! drop-shadow-[0px_0px_6px_#BCFF9E33]"
              />
            )}

            <Badge
              size="sm"
              variant={Number(tierStatsQuery.data?.roi) < 0 ? "destructive" : "positive"}
            >
              ROI: <Cell value={tierStatsQuery.data?.roi} percentage />
            </Badge>
          </div>

          <PnLTimeSeries />
        </div>

        <div className="flex justify-between">
          <div className="flex-1">
            <p className="text-muted-foreground">Avg. Vol</p>
            {/* todo:  */}
            <div>{formatCurrency(tierStatsQuery.data?.avg_volume ?? 0, { abbreviate: true })}</div>
          </div>

          <div className="flex-1">
            <p className="text-muted-foreground">Trades</p>

            <div>
              {tierStatsQuery.isLoading ? (
                <Skeleton className="flex h-5 w-32" />
              ) : (
                <p>
                  {tierStatsQuery.data?.trade_count ?? (
                    <span className="text-muted-foreground">--/--</span>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="flex-1">
            <p className="text-muted-foreground">Win Rate</p>
            {tierStatsQuery.isLoading ? (
              <Skeleton className="flex h-5 w-32" />
            ) : (
              <Cell
                percentage
                colorCoded={false}
                value={
                  tierStatsQuery.data?.wins && tierStatsQuery.data.trade_count
                    ? (tierStatsQuery.data.wins / tierStatsQuery.data.trade_count) * 100
                    : null
                }
              />
            )}
          </div>
        </div>

        <Separator className="my-3" />

        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <Wrapper title="Last Trade">
            {getTimeDifference(tierStatsQuery.data?.last_closed_trade)}
          </Wrapper>
          <Wrapper title="Avg. Leverage">{tierStatsQuery.data?.avg_leverage}x</Wrapper>
          <Wrapper title="Runtime">
            {getTimeDifference(tierStatsQuery.data?.first_open_trade)}
          </Wrapper>
          <Wrapper title="Profit Rate">
            {formatPercentage(tierStatsQuery.data?.profit_rate)}
          </Wrapper>
          <Wrapper title="Followers">{followersQuery.data?.count}</Wrapper>
        </div>
      </CardContent>
    </Card>
  )
}

export default PerpTraderStats
