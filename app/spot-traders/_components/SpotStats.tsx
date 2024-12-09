import React from "react"
import { ArrowUpRight } from "lucide-react"

import { useSpotAddressStatsQuery } from "../_hooks"
import useAllocation from "~/app/traders/[traderAddress]/hooks/useAllocation"
import useBalances from "~/app/traders/[traderAddress]/hooks/useBalances"
import usePulsarApi from "~/app/traders/[traderAddress]/hooks/usePulsarApi"
import { useTierStatsQuery } from "~/app/traders/hooks"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import PieChart from "~/app/traders/[traderAddress]/_components/PieChart"
import RankStats from "~/app/traders/[traderAddress]/_components/RankStats"
import { Cell } from "~/components/tableCells"
import { Separator, Skeleton } from "~/components/ui"

import { ProtocolKeys } from "~/constants/protocols"
import { Tier } from "~/types"
import { cn, getTimeDifference } from "~/utils"
import { formatPercentage } from "~/utils/format"

interface WrapperProps {
  children: React.ReactNode
  className?: string
}

const Wrapper = ({ children, className = "" }: WrapperProps) => (
  <div
    className={cn(
      "flex-1 rounded-xl bg-gradient-to-r from-white/[0.04] to-white/10 p-3",
      className
    )}
  >
    {children}
  </div>
)

interface Props {
  traderAddress: string
  protocol: ProtocolKeys | null
}

const SpotStats = ({ traderAddress, protocol }: Props) => {
  const tierStatsQuery = useTierStatsQuery(traderAddress, protocol, Tier.ALL_TIME) //TODO: remove
  const spotAddressStatsQuery = useSpotAddressStatsQuery(traderAddress)

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const pulsarApiQuery = usePulsarApi(traderAddress)

  const totalAssets = useBalances(
    pulsarApiQuery?.data?.tokens.stats || [],
    pulsarApiQuery?.data?.integrations.stats || []
  )

  const allocation = useAllocation(
    pulsarApiQuery?.data?.tokens.stats || [],
    pulsarApiQuery?.data?.integrations.stats || []
  )

  return (
    <div className="grid w-full grid-cols-2 gap-3 p-3 lg:mb-8 lg:grid-cols-7 lg:gap-4 lg:p-0">
      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              className="text-base font-bold lg:text-lg"
              value={spotAddressStatsQuery.data?.pnl}
            />
          )}
        </div>
        <p className="text-text-secondary">Realised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-7">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              className="text-base font-bold lg:text-lg"
              value={spotAddressStatsQuery.data?.pnl}
            />
          )}
        </div>
        <p className="text-text-secondary">Unrealised PnL</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-6">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="text-base font-bold lg:text-lg"
              value={spotAddressStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-text-secondary">Realized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="text-base font-bold lg:text-lg"
              value={spotAddressStatsQuery.data?.roi}
            />
          )}
        </div>
        <p className="text-text-secondary">Unrealized ROI</p>
      </Wrapper>

      <Wrapper className="space-y-1">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <Cell
              percentage
              className="text-base font-bold lg:text-lg"
              value={
                spotAddressStatsQuery.data?.wins && tierStatsQuery.data?.trade_count
                  ? (spotAddressStatsQuery.data?.wins / tierStatsQuery.data?.trade_count) * 100
                  : null
              }
            />
          )}
        </div>
        <p className="text-text-secondary">Win Rate</p>
      </Wrapper>

      <Wrapper className="space-y-1 lg:order-8">
        <div>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-8 w-32" />
          ) : (
            <p className="text-base font-bold lg:text-lg">
              {tierStatsQuery.data?.trade_count ? (
                tierStatsQuery.data.trade_count
              ) : (
                <span className="text-text-muted">--/--</span>
              )}
            </p>
          )}
        </div>
        <p className="text-text-secondary">Total Orders</p>
      </Wrapper>

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-4">
        <RankStats protocol={protocol} traderAddress={traderAddress} />
      </Wrapper>

      <Wrapper className="col-span-2 row-span-3 flex flex-col lg:order-5">
        <div className="mb-2 flex items-center justify-between whitespace-nowrap font-bold">
          <p>Portfolio Balance</p>
          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatCurrency(totalAssets.totalAssets)}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Wallet Tokens</p>

          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-text-secondary">
              <span className="mr-1 text-text-muted">
                (
                {formatPercentage((totalAssets.totalTokens / totalAssets.totalAssets) * 100, {
                  precision: 2,
                })}
                )
              </span>
              {formatCurrency(totalAssets.totalTokens)}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">DeFi Holdings</p>

          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-text-secondary">
              <span className="mr-1 text-text-muted">
                (
                {formatPercentage(
                  ((totalAssets.totalAssets - totalAssets.totalTokens) / totalAssets.totalAssets) *
                    100,
                  { precision: 2 }
                )}
                )
              </span>
              {formatCurrency(totalAssets.totalAssets - totalAssets.totalTokens)}
            </p>
          )}
        </div>

        <Separator className="my-4" />

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="font-bold">Token Allocation</p>
          <a
            href={`${process.env.NEXT_PUBLIC_PULSAR_BASE_URL}?active=${traderAddress}`}
            target="_blank"
            rel="noopener noreferer"
            className="flex items-center gap-1 text-text-secondary"
          >
            Pulsar Finance
            <ArrowUpRight size={12} />
          </a>
        </div>

        <PieChart
          data={allocation.tokens}
          totalValue={allocation.totalValue}
          isLoading={pulsarApiQuery.isLoading}
        />
      </Wrapper>

      <Wrapper className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 lg:order-9 lg:col-span-3">
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="whitespace-nowrap text-text-secondary">Last Trade</p>

          {spotAddressStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : tierStatsQuery.data?.first_open_trade ? (
            <p>{getTimeDifference(tierStatsQuery.data?.last_closed_trade)}</p>
          ) : (
            <span className="text-text-muted">--/--</span>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Moonshots</p>
          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>{tierStatsQuery.data?.avg_leverage}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Avg. Order</p>

          {tierStatsQuery.isLoading ? (
            <Skeleton className="flex h-5 w-full" />
          ) : (
            <p>
              {formatCurrency(tierStatsQuery.data?.avg_volume || null, {
                abbreviate: !isDesktop,
              })}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Runtime</p>
          {spotAddressStatsQuery.isLoading ? (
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
          <p className="text-text-secondary">Profit Rate</p>
          {pulsarApiQuery.isLoading ? (
            <Skeleton className="h-4 w-14" />
          ) : (
            <p>{formatPercentage(tierStatsQuery.data?.profit_rate)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-text-secondary">Followers</p>

          {pulsarApiQuery.isLoading ? (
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
