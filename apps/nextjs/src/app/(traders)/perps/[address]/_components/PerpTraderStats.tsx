import React from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useFollowersCountQuery } from "@shotgun/hooks/favorites"
import { usePerpsAvailableTiersQuery, useTierStatsQuery } from "@shotgun/hooks/perps"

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
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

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

  const Wrapper = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-4 whitespace-nowrap">
      <p className="whitespace-nowrap text-muted-foreground">{title}</p>

      {tierStatsQuery.isLoading ? <Skeleton className="flex h-5 w-full" /> : children}
    </div>
  )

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
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="text-3xl !font-bold" value={tierStatsQuery.data?.pnl} />
          )}

          <Badge
            className={cn("rounded-full", {
              ["bg-[#E34F52]/10 text-[#E34F52]"]: Number(tierStatsQuery.data?.roi) < 0,
              ["bg-muted-foreground/10"]: Number(tierStatsQuery.data?.roi) === 0,
              ["bg-[#60CA8B]/10 text-[#60CA8B]"]: Number(tierStatsQuery.data?.roi) > 0,
            })}
          >
            ROI: <Cell className="font-bold" value={tierStatsQuery.data?.roi} percentage />
          </Badge>
        </div>

        <PnLTimeSeries />
      </div>

      <div className="flex justify-between">
        <div>
          <p className="text-muted-foreground">AVG. VOL</p>
          <div>{formatAmount(tierStatsQuery.data?.avg_volume, { abbreviate: true })}</div>
        </div>

        <div>
          <p className="text-muted-foreground">TRADES</p>

          <div>
            {tierStatsQuery.isLoading ? (
              <Skeleton className="flex h-5 w-32" />
            ) : (
              <p className="font-bold">
                {tierStatsQuery.data?.trade_count ? (
                  tierStatsQuery.data.trade_count
                ) : (
                  <span className="text-muted-foreground">--/--</span>
                )}
              </p>
            )}
          </div>
        </div>

        <div>
          <p className="text-muted-foreground">WIN RATE</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              percentage
              className="font-bold"
              value={
                tierStatsQuery.data?.wins && tierStatsQuery.data.trade_count
                  ? (tierStatsQuery.data.wins / tierStatsQuery.data.trade_count) * 100
                  : null
              }
            />
          )}
        </div>
      </div>

      <Separator className="my-4" />

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <Wrapper title="Last Trade">
          {getTimeDifference(tierStatsQuery.data?.last_closed_trade)}
        </Wrapper>
        <Wrapper title="Avg. Leverage">{tierStatsQuery.data?.avg_leverage}x</Wrapper>
        <Wrapper title="Avg. Volume">
          {formatCurrency(tierStatsQuery.data?.avg_volume ?? 0)}
        </Wrapper>
        <Wrapper title="Runtime">
          {getTimeDifference(tierStatsQuery.data?.first_open_trade)}
        </Wrapper>
        <Wrapper title="Profit Rate">{formatPercentage(tierStatsQuery.data?.profit_rate)}</Wrapper>
        <Wrapper title="Followers">{followersQuery.data?.count}</Wrapper>
      </div>
    </>
  )
}

export default PerpTraderStats
