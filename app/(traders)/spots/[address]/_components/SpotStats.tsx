import React from "react"

import { useSpotAddressStatsQuery } from "../../_hooks"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import PortfolioStats from "~/app/(traders)/perps/[address]/_components/PortfolioStats"
import RankStats from "~/app/(traders)/perps/[address]/_components/RankStats"
import { Cell } from "~/components/tableCells"
import { Skeleton } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"
import { ChainKeys } from "~/types/chains"
import { cn, getTimeDifference } from "~/utils"
import { formatPercentage } from "~/utils/format"
import tierData from "./mockdata2.json"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div className={cn("flex-1 rounded-xl bg-white/[0.02] px-4 py-3", className)}>{children}</div>
)

interface Props {
  traderAddress: string
}

const SpotStats = ({ traderAddress }: Props) => {
  const spotAddressStatsQuery = useSpotAddressStatsQuery({
    address: traderAddress,
    chain: ChainKeys.SOLANA,
  })
  // const tierStatsQuery = useTierStatsQuery(traderAddress, protocol, Tier.ALL_TIME) //TODO: remove
  const tierStatsQuery = { data: tierData, isLoading: false }

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:mb-8 lg:grid-cols-7 lg:gap-2 lg:p-0">
      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell className="font-bold" value={spotAddressStatsQuery.data?.pnl} />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell className="font-bold" value={undefined} />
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
              value={spotAddressStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-[#ABAEB9]">Realized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-7">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              colorCoded={false}
              className="font-bold"
              value={spotAddressStatsQuery.data?.roi}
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
              {Number(spotAddressStatsQuery.data?.wins) +
                Number(spotAddressStatsQuery.data?.losses)}{" "}
              <span className="text-xs font-normal text-[#80C69A]">
                {spotAddressStatsQuery.data?.wins} /{" "}
                <span className="font-normal text-[#E57070]">
                  {spotAddressStatsQuery.data?.losses}
                </span>
              </span>
            </p>
          )}
        </div>
        <p className="text-[#ABAEB9]">Total Orders</p>
      </Wrapper>

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4">
        {isDesktop ? (
          <RankStats traderAddress={""} protocol={ProtocolKeys.BINANCE} />
        ) : (
          <div>{/* <StatsCarousel traderAddress={traderAddress} /> */}</div>
        )}
      </Wrapper>

      {isDesktop && (
        <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-5">
          <PortfolioStats traderAddress={"0x4b711234ff5e444024afe00437f1e60dbcd2386a"} />
        </Wrapper>
      )}

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-9 lg:col-span-3">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-[#ABAEB9]">Last Trade</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : tierStatsQuery.data?.first_open_trade ? (
            <p>1d</p>
          ) : (
            <span className="text-text-muted">--/--</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Moonshots</p>
          {tierStatsQuery.isLoading ? <Skeleton className="flex h-5 w-full" /> : <p>{1}</p>}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Avg. Order</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{formatCurrency(4449.2)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Runtime</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {tierStatsQuery.data?.first_open_trade ? (
                getTimeDifference(tierStatsQuery.data?.first_open_trade)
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
            <p>{formatPercentage(tierStatsQuery.data?.profit_rate)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-[#ABAEB9]">Followers</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{tierStatsQuery.data?.number_followers}</p>
          )}
        </div>
      </Wrapper>
    </div>
  )
}

export default SpotStats
