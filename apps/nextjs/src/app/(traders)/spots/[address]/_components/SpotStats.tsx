import React from "react"

import { useSpotAddressStatsQuery, useSpotUnrealizedStatsQuery } from "@shotgun/hooks/spots"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"
import RankStats from "~/app/(traders)/perps/[address]/_components/RankStats"
import StatsCarousel from "~/app/(traders)/perps/[address]/_components/StatsCarousel"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { Tier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { spotApiBaseUrl } from "~/constants"
import { env } from "~/env"
import mockdata from "./mockdata.json"
import tierData from "./mockdata2.json"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div className={cn("flex-1 rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</div>
)

interface Props {
  address: string
  protocol: ProtocolKeys | null
  tier: Tier
}

const isDev = env.NEXT_PUBLIC_DEV_ENV === "true"

const SpotStats = ({ address, protocol, tier }: Props) => {
  const tierStatsQuery = { data: tierData, isLoading: false }

  const apiQuery = useSpotAddressStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
    tier,
  })
  const spotUnrealizedStatsQuery = useSpotUnrealizedStatsQuery(spotApiBaseUrl, {
    address,
    chain: ChainKeys.SOLANA,
  })

  const spotAddressStatsQuery = isDev ? apiQuery : { data: mockdata, isLoading: false }

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:mb-8 lg:grid-cols-7 lg:gap-2 lg:p-0">
      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            <Cell className="font-bold" value={spotAddressStatsQuery.data?.pnl} />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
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
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="font-bold"
              colorCoded={false}
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              value={spotAddressStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-7">
        <div>
          {spotUnrealizedStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              colorCoded={false}
              className="font-bold"
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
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
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell percentage className="font-bold" value={spotAddressStatsQuery.data?.win_rate} />
          )}
        </div>
        <p className="text-[#ABAEB9]">Win Rate</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-8">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <p className="font-bold">
              {Number(spotAddressStatsQuery.data?.total_trades)}{" "}
              <span className="text-xs font-normal text-[#80C69A]">
                {isDev ? (
                  <>
                    --/-- / <span className="font-normal text-[#E57070]">--/--</span>
                  </>
                ) : (
                  <>
                    {20} / <span className="font-normal text-[#E57070]">{11}</span>
                  </>
                )}
              </span>
            </p>
          )}
        </div>
        <p className="text-[#ABAEB9]">Total Orders</p>
      </Wrapper>

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4">
        {isDesktop ? (
          isDev ? (
            <></>
          ) : (
            <RankStats protocol={protocol} traderAddress={address} />
          )
        ) : (
          <div>
            <StatsCarousel protocol={protocol} traderAddress={address} />
          </div>
        )}
      </Wrapper>

      {isDesktop && (
        <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-5">
          <PortfolioStats
            traderAddress={"0x4b711234ff5e444024afe00437f1e60dbcd2386a"}
            chain={ChainKeys.SOLANA}
          />
        </Wrapper>
      )}

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-9 lg:col-span-3">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-[#ABAEB9]">Last Trade</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : tierStatsQuery.data.first_open_trade ? (
            <p>{isDev ? "" : "1d"}</p>
          ) : (
            <span className="text-text-muted">--/--</span>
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

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{formatCurrency(isDev ? apiQuery.data?.avg_order : 4449.2)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Runtime</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {tierStatsQuery.data.first_open_trade ? (
                isDev ? (
                  ""
                ) : (
                  getTimeDifference(tierStatsQuery.data.first_open_trade)
                )
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Profit Rate</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{isDev ? "" : formatPercentage(tierStatsQuery.data.profit_rate)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Followers</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{isDev ? "" : tierStatsQuery.data.number_followers}</p>
          )}
        </div>
      </Wrapper>
    </div>
  )
}

export default SpotStats
