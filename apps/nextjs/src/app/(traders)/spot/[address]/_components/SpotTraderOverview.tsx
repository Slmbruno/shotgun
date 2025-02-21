"use client"

import React from "react"
import { useParams } from "next/navigation"

import useSpotTraderParams from "../_hooks/useSpotTraderParams"
import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spot"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"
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
import mockdata from "./mockdata.json"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div className={cn("flex-1 rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</div>
)

const isDev = env.NEXT_PUBLIC_DEV_ENV === "true"

const chain = ChainKeys.SOLANA

const SpotTraderOverview = () => {
  const { address } = useParams<{ address: string }>()

  const [{ tier }, setParams] = useSpotTraderParams()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const apiQuery = useSpotAddressStatsQuery(spotApiBaseUrl, { address, chain, tier })
  const spotUnrealizedStatsQuery = useSpotUnrealizedStatsQuery(spotApiBaseUrl, { address, chain })

  const spotAddressStatsQuery = isDev ? apiQuery : { data: mockdata, isLoading: false }

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:mb-8 lg:grid-cols-9 lg:gap-2 lg:p-0">
      <Wrapper className="space-y-1">
        <div className="flex justify-between">
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell className="font-bold" value={spotAddressStatsQuery.data?.pnl} />
          )}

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

        <p className="text-[#ABAEB9]">Realised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              className="font-bold"
              value={isDev ? spotUnrealizedStatsQuery.data?.unrealized_pnl : 12633}
            />
          )}
        </div>
        <p className="text-[#ABAEB9]">Unrealised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-6">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              percentage
              className="font-bold"
              colorCoded={false}
              value={spotAddressStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-7">
        <div>
          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell
              percentage
              colorCoded={false}
              className="font-bold"
              value={
                isDev
                  ? spotUnrealizedStatsQuery.data?.unrealized_roi
                  : spotAddressStatsQuery.data?.roi
              }
            />
          )}
        </div>
        <p className="text-[#ABAEB9]">Unrealized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={spotAddressStatsQuery.data?.win_rate} />
          )}
        </div>
        <p className="text-[#ABAEB9]">Win Rate</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-8">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-32" />
          ) : (
            <div className="flex items-end gap-2">
              <p className="font-bold">{Number(spotAddressStatsQuery.data?.total_trades)} </p>
              {isDev ? (
                <p className="text-muted-foreground">
                  <span className="text-[#80C69A]">{apiQuery.data?.number_buys}</span>
                  {" / "}
                  <span className="text-[#E57070]"> {apiQuery.data?.number_sells}</span>
                </p>
              ) : (
                <>
                  {20} / <span className="font-normal text-[#E57070]">{11}</span>
                </>
              )}
            </div>
          )}
        </div>
        <p className="text-[#ABAEB9]">Total Orders</p>
      </Wrapper>

      <Wrapper className="col-span-3 row-span-3 grid place-content-center text-center lg:order-4">
        <p>Number of Copiers</p>
        <p className="text-4xl">56</p>
      </Wrapper>

      {isDesktop && (
        <Wrapper className="col-span-3 row-span-3 flex flex-col lg:order-5">
          <PortfolioStats
            traderAddress={"0x4b711234ff5e444024afe00437f1e60dbcd2386a"}
            chain={ChainKeys.SOLANA}
          />
        </Wrapper>
      )}

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-9 lg:col-span-3">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-[#ABAEB9]">Last Trade</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{isDev ? getTimeDifference(apiQuery.data?.last_trade ?? 0) : "1d"}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Moonshots</p>

          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{isDev ? spotUnrealizedStatsQuery.data?.moonshots : 1}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Avg. Order</p>

          {apiQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{formatCurrency(isDev ? apiQuery.data?.avg_order : 4449.2)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Runtime</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {spotAddressStatsQuery.data ? (
                isDev ? (
                  getTimeDifference(apiQuery.data?.runtime ?? 0)
                ) : (
                  <span>13d</span>
                )
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Profit Rate</p>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(isDev ? apiQuery.data?.profit_rate : 40)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Followers</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{isDev ? "" : 2}</p>
          )}
        </div>
      </Wrapper>
    </div>
  )
}

export default SpotTraderOverview
