"use client"

import { useState } from "react"
import {
  ChefHat,
  ChevronDown,
  Crown,
  File,
  Flame,
  Globe,
  Origami,
  Pill,
  Search,
  Settings2,
  Share,
  Share2,
  Star,
  Store,
  Telescope,
  UserRoundCheck,
  UsersRound,
} from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetTokenInfo } from "@shotgun/hooks/trade"

import { Button, Image, Separator, Skeleton } from "../../../components/ui"
import AllTradesTable from "./_components/AllTradesTable"
import BuySellWidget from "./_components/BuySellWidget"
import DevTokensTable from "./_components/DevTokensTable"
import TopHoldersTable from "./_components/TopHoldersTable"
import TopTradersTable from "./_components/TopTradersTable"
import YourHoldingsTable from "./_components/YourHoldingsTable"
import { Card } from "~/components/Card"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { Cell } from "~/components/tableCells"
import TVChartContainer from "~/components/TVChartContainer"
import CopyButton from "~/components/ui/CopyButton"
import { TableWrapper } from "~/components/ui/Table"

import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"

const tableTabs = [
  "All Trades",
  "Your Holdings",
  "Top Holders",
  "Top Traders",
  "Dev Tokens",
] as const
type TableTab = (typeof tableTabs)[number]

function Trade() {
  const [tokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault("7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs")
  )

  const [activeTableTab, setActiveTableTab] = useState<TableTab>("All Trades")

  const { formatCurrency } = useCurrencyFormatter()

  const { data: token, isLoading: isTokenLoading } = useGetTokenInfo(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: "1m",
  })

  const renderTable = () => {
    switch (activeTableTab) {
      case "All Trades":
        return <AllTradesTable address={tokenAddress} />
      case "Your Holdings":
        return <YourHoldingsTable />
      case "Top Holders":
        return <TopHoldersTable address={tokenAddress} />
      case "Top Traders":
        return <TopTradersTable address={tokenAddress} tokenData={token} />
      case "Dev Tokens":
        return <DevTokensTable deployerAddress={token?.pool.dev_address ?? ""} />
      default:
        return (
          <div className="text-muted-foreground grid size-full place-content-center">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className="flex size-full gap-1 p-1">
      <section id="left" className="flex min-h-0 flex-1 flex-col gap-1">
        <div className="border-border bg-card flex items-center justify-between rounded-md border px-4 py-3">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2.5">
              <Image
                src={token?.metadata.image ?? undefined}
                alt=""
                width={40}
                height={40}
                className="border-border rounded-full border"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-base font-medium">{token?.metadata.symbol}</p>
                  <p className="text-muted-foreground text-xs">{token?.metadata.name}</p>
                  <CopyButton text={tokenAddress} />
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-positive-foreground">
                    {getTimeDifference(Number(token?.metadata.created_time))}
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      target="_blank"
                      rel="noopener,noreferer"
                      href={`https://pump.fun/coin/${tokenAddress}`}
                    >
                      <Pill className="stroke-muted-foreground size-3" />
                    </a>
                    {token?.metadata.twitter && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.twitter}>
                        <Image
                          src="/X.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="stroke-muted-foreground size-3"
                        />
                      </a>
                    )}
                    {token?.metadata.telegram && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.telegram}>
                        <Telescope className="stroke-muted-foreground size-3" />
                      </a>
                    )}
                    {token?.metadata.website && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.website}>
                        <Globe className="stroke-muted-foreground size-3" />
                      </a>
                    )}

                    <a
                      target="_blank"
                      rel="noopener,noreferer"
                      className="text-muted-foreground! flex items-center text-xs"
                      href={`https://x.com/search?q=${tokenAddress}&src=typed_query&f=live`}
                    >
                      <Search className="size-3" /> CA
                    </a>
                  </div>
                </div>
              </div>

              <Button variant="ghost" size="icon">
                <ChevronDown className="size-6" />
              </Button>
            </div>

            <div className="flex gap-5">
              <div>
                <p className="text-muted-foreground text-xs">MCap</p>
                <p className="font-medium">
                  {formatCurrency(token?.pool.market_cap, { abbreviate: true })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Price</p>
                <p className="font-medium">
                  {formatCurrency(token?.stats.price, { abbreviate: true, precision: 2 })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Liquidity</p>
                <p className="text-destructive-light font-medium">
                  {formatCurrency(token?.pool.liquidity, { abbreviate: true })}
                </p>
              </div>
              <div>
                <p className="text-xs text-red-500">Supply</p>
                <p className="font-medium text-red-500">
                  {formatCurrency(token?.stats.volume, { abbreviate: true })}
                </p>
              </div>
              <div>
                <p className="text-xs text-red-500">Global Fees Paid</p>
                <div className="flex items-center gap-1 font-medium text-red-500">
                  <Image
                    src="/Solana.svg"
                    alt=""
                    width={12}
                    height={12}
                    className="border-border size-3 shrink-0 rounded-full border"
                  />
                  {formatCurrency(token?.stats.volume, { abbreviate: true })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 font-medium text-red-500">
              <Crown className="stroke-alert-foreground size-4" />
              <p>0</p>
            </div>

            <div className="flex items-center gap-2 p-2.5 font-medium text-red-500">
              <Share className="size-4" />
              <p>Share PnL</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                void navigator.clipboard.writeText(window.location.href)
                toast.success("Copied to clipboard")
              }}
            >
              <Share2 className="stroke-muted-foreground size-6" />
            </Button>
            <Button variant="ghost" size="icon">
              <Star className="size-6 stroke-red-500" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings2 className="size-6 stroke-red-500" />
            </Button>
          </div>
        </div>

        <Card className="flex-1">
          {isTokenLoading ? (
            <Loader contained />
          ) : (
            <TVChartContainer symbolName={token?.metadata.symbol ?? ""} />
          )}
        </Card>

        <TableWrapper className="flex min-h-0 flex-1 flex-col">
          <div className="border-border border-b">
            <MainTab
              role="perps-trader-tab"
              className="scrollbar-hide w-full overflow-scroll lg:w-fit"
              activeTab={activeTableTab}
              onChange={(tab) => setActiveTableTab(tab)}
              tabs={tableTabs.map((tab) => ({ value: tab, label: tab }))}
            />
          </div>

          {renderTable()}
        </TableWrapper>
      </section>

      <section id="right" className="flex min-h-0 w-[364px] flex-col gap-1">
        <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
          <p className="px-3 py-2 text-red-500">Your {token?.metadata.symbol} Stats</p>

          <div className="grid grid-cols-2 p-3">
            <p className="text-muted-foreground">
              Bought <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              Holdings <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              Sold <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              PnL <Cell value={0} /> (<Cell value={0} percentage />)
            </p>
          </div>
        </div>

        <BuySellWidget token={token} />

        <VolumeInsights tokenAddress={tokenAddress} />

        <div className="bg-card border-border col-span-4 flex flex-col rounded-md border p-3">
          <p className="">Token Info</p>

          <div className="grid grid-cols-3 gap-4 py-3">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <UserRoundCheck className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.top_10)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Top 10 H.</p>
            </div>

            <div className="flex flex-col items-center gap-1 text-red-500">
              <div className="flex items-center gap-1">
                <ChefHat className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.dev_holding ?? 0)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Dev H.</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <UsersRound className="size-3" />
                <p className="font-medium">
                  {formatAmount(token?.stats.holders, { abbreviate: true })}
                </p>
              </div>
              <p className="text-muted-foreground text-xs">Holders</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <Flame className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.burnt)}</p>
              </div>
              <p className="text-muted-foreground text-xs">LP Burned</p>
            </div>

            <div className="flex flex-col items-center gap-1 text-red-500">
              <div className="flex items-center gap-1">
                <Store className="size-3" />
                <p className="font-medium">{formatPercentage(0)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Dex Paid</p>
            </div>

            <div className="flex flex-col items-center gap-1 text-red-500">
              <div className="flex items-center gap-1">
                <Origami className="size-3" />
                <p className="font-medium">{formatPercentage(0)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Migrated</p>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="bg-card border-border text-muted-foreground flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
            <div className="flex items-center gap-1">
              <File className="size-3" />
              <p>CA: {tokenAddress.slice(0, 26)}...</p>
            </div>
            <CopyButton text={tokenAddress} />
          </div>

          <div className="bg-card border-border text-muted-foreground flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
            <div className="flex items-center gap-1">
              <File className="size-3" />
              <p>DA: {token?.pool.dev_address ?? ""}</p>
            </div>
            <CopyButton text={token?.pool.dev_address ?? ""} />
          </div>
        </div>
      </section>
    </div>
  )
}

const VolumeInsightsSkeleton = () => <Skeleton className="flex h-5 w-full" />

const VolumeInsights = ({ tokenAddress }: { tokenAddress: string }) => {
  const [timeframe, setTimeframe] = useState<TrendingTokenTimeframe>("24h")

  const { formatCurrency } = useCurrencyFormatter()

  const { data: token, isLoading } = useGetTokenInfo(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: timeframe,
  })

  return (
    <div className="bg-card border-border flex flex-col gap-4 rounded-md border p-3">
      <p className="">Volume Insights</p>

      <div className="grid grid-cols-4 gap-2">
        <button
          className={cn("border-border hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "5m",
          })}
          onClick={() => setTimeframe("5m")}
        >
          <p className="text-xs">5m</p>

          {isLoading ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={token?.stats.price_change["5m"]}
              percentage
              decimals={2}
              className="font-medium"
            />
          )}
        </button>
        <button
          onClick={() => setTimeframe("1h")}
          className={cn("border-border hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "1h",
          })}
        >
          <p className="text-xs">1h</p>
          {isLoading ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={token?.stats.price_change["1h"]}
              percentage
              decimals={2}
              className="font-medium"
            />
          )}
        </button>
        <button
          onClick={() => setTimeframe("6h")}
          className={cn("border-border hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "6h",
          })}
        >
          <p className="text-xs">6h</p>
          {isLoading ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={token?.stats.price_change["6h"]}
              percentage
              decimals={2}
              className="font-medium"
            />
          )}
        </button>
        <button
          onClick={() => setTimeframe("24h")}
          className={cn("border-border hover:bg-accent rounded-md border p-1.5 text-center", {
            "border-foreground/60": timeframe === "24h",
          })}
        >
          <p className="text-xs">24h</p>
          {isLoading ? (
            <VolumeInsightsSkeleton />
          ) : (
            <Cell
              value={token?.stats.price_change["24h"]}
              percentage
              decimals={2}
              className="font-medium"
            />
          )}
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-10 gap-1">
          <div className="col-span-2">
            <p className="text-muted-foreground">Vol</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <Cell value={token?.stats.volume} colorCoded={false} />
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-muted-foreground">Buys</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-positive">
                <span>{formatAmount(token?.stats.buys, { abbreviate: true, decimals: 0 })}</span>/
                <span>
                  {formatCurrency(token?.stats.bought, { abbreviate: true, decimals: 0 })}
                </span>
              </p>
            )}
          </div>
          <div className="col-span-3 text-center">
            <p className="text-muted-foreground">Sells</p>
            {isLoading ? (
              <VolumeInsightsSkeleton />
            ) : (
              <p className="text-destructive">
                <span>{formatAmount(token?.stats.sells, { abbreviate: true, decimals: 0 })}</span>/
                <span>{formatCurrency(token?.stats.sold, { abbreviate: true, decimals: 0 })}</span>
              </p>
            )}
          </div>
          <div className="col-span-2 text-end">
            <p className="text-muted-foreground">Net Vol</p>
            {isLoading ? <VolumeInsightsSkeleton /> : <Cell value={token?.stats.net_volume} />}
          </div>
        </div>
        <div className="bg-positive flex h-1 w-full justify-end rounded-full">
          <span
            className="bg-destructive flex h-full rounded-full"
            style={{
              width: `${((token?.stats.sold ?? 0) / ((token?.stats.bought ?? 0) + (token?.stats.sold ?? 0))) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default Trade
