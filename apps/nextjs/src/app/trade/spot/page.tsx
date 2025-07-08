"use client"

import { useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowDown,
  ArrowUp,
  ChefHat,
  ChevronDown,
  Crosshair,
  Crown,
  File,
  Flame,
  Globe,
  LineChart,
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

import { useFavoriteAssets } from "./hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useBatchPortfolioQuery } from "@shotgun/hooks/portfolio"
import {
  useGetDevInfo,
  useGetTokenHolders,
  useGetTokenInfo,
  useGetTokenStats,
} from "@shotgun/hooks/trade"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import AssetDialogPopover from "../_components/AssetDialogPopover"
import { Button, Image, Separator, Skeleton } from "../../../components/ui"
import BuySellWidget from "./_components/BuySellWidget"
import Tables from "./_components/Tables"
import TradesPanel from "./_components/TradesPanel"
import CurveIndicator from "~/app/trenches/_components/CurveIndicator"
import { colorMap, getMarketDef, marketImageMap } from "~/app/trenches/_components/TokenRow"
import { Card } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Loader from "~/components/Loader"
import ResizableDiv from "~/components/ResizeableDiv"
import { Cell } from "~/components/tableCells"
import TVChartContainer from "~/components/TVChartContainer"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { TrendingTokenTimeframe } from "@shotgun/types/trending"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { SpotWatchlist, WebSocketClientProvider } from "./WebsocketClient"

const WatchlistBar = () => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: watchlist } = useQuery<SpotWatchlist | undefined>({
    queryKey: ["spot-watchlist"],
    queryFn: () => {
      return {}
    },
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })

  return (
    <div className="bg-foreground/[0.01] flex items-center gap-1.5 border-y px-6 py-2">
      <div className="flex items-center gap-1">
        <button
          disabled
          className="rounded-xs p-1"
          // onClick={() => setIsWatchlistOpen(!isWatchlistOpen)}
        >
          <Star className="stroke-primary size-3" />
        </button>

        <FeatureEnabled featureFlag="DEV_ENV">
          <button className="hover:bg-accent rounded-xs p-1">
            <LineChart className="stroke-muted-foreground size-3" />
          </button>
        </FeatureEnabled>
      </div>

      <>
        <Separator orientation="vertical" className="h-3" />
        <div className="flex items-center gap-3">
          {Object.entries(watchlist ?? {}).map(([address, asset]) => (
            <div key={address} className="flex items-center gap-1 text-xs">
              <p className="text-muted-foreground">{asset.denom}</p>
              <p className="text-muted-foreground opacity-60">
                {formatCurrency(asset.price, { abbreviate: true, precision: 4 })}
              </p>

              {asset.price_change > 0 ? (
                <ArrowUp className="stroke-primary size-3" />
              ) : (
                <ArrowDown className="stroke-destructive size-3" />
              )}
              <p
                className={cn(
                  "text-xs",
                  asset.price_change > 0 ? "text-primary" : "text-destructive"
                )}
              >
                {formatPercentage(asset.price_change)}
              </p>
            </div>
          ))}
        </div>
      </>
    </div>
  )
}

function SpotTradingPage() {
  const [tokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault("9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump")
  )
  const [showTokenInfo, setShowTokenInfo] = useState(true)

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const { formatCurrency } = useCurrencyFormatter()

  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const { data: portfolioData, isLoading: isPortfolioLoading } = useBatchPortfolioQuery(
    solanaApiBaseUrl,
    activeWallets
  )
  const { data: walletBalances, pending: isLoading } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: activeWallets,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )
  const { data: holders, isLoading: isHoldersLoading } = useGetTokenHolders(solanaApiBaseUrl, {
    token: tokenAddress,
  })
  const { data: token, isLoading: isTokenLoading } = useGetTokenInfo(solanaApiBaseUrl, {
    token: tokenAddress,
  })
  const { data: devInfo, isLoading: isDevInfoLoading } = useGetDevInfo(solanaApiBaseUrl, {
    token: tokenAddress,
  })

  const isFavorite = useMemo(
    () => favoriteAssets.some((asset) => asset.address === tokenAddress),
    [favoriteAssets, tokenAddress]
  )

  const walletStats = useMemo(() => {
    const stats = { bought: 0, sold: 0, holdings: 0, pnl: 0, roi: 0 }

    if (isPortfolioLoading || isLoading || !portfolioData?.wallets) return stats

    Object.entries(portfolioData.wallets).forEach(([address, balances]) => {
      const tokenStats = balances.tokens[tokenAddress]
      const pulsarData = walletBalances[address]?.[tokenAddress]

      if (!tokenStats || !pulsarData) return

      const balanceUsd = Number(pulsarData.balance) * (pulsarData.price || 0)

      stats.bought += tokenStats.total_invested
      stats.sold += tokenStats.sold_usd
      stats.holdings += balanceUsd
      stats.pnl += tokenStats.realized
      stats.roi = (stats.pnl / stats.bought) * 100
    })

    return stats
  }, [isLoading, isPortfolioLoading, portfolioData?.wallets, tokenAddress, walletBalances])

  // next head doesn't work with app router
  // this seems to be the best way to set the title dynamically
  useEffect(() => {
    if (token) {
      document.title = `${new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(Number(token.pool.price))} | ${token.metadata.symbol} | Shotgun.fun`
    }
  }, [token])

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isFavorite) {
      setFavoriteAssets((prev) => prev.filter((asset) => asset.address !== tokenAddress))
    } else {
      setFavoriteAssets((prev) => [
        ...prev,
        {
          address: tokenAddress,
          denom: token?.metadata.symbol ?? "",
          poolAddress: token?.pool.address ?? "",
        },
      ])
    }
  }

  return (
    <WebSocketClientProvider>
      <div className="flex size-full flex-col">
        {favoriteAssets.length > 0 && <WatchlistBar />}

        <div className="relative flex size-full gap-1 overflow-y-auto p-1">
          <section id="left" className="flex max-h-screen flex-1 flex-col gap-1 overflow-auto">
            <Card className="scrollbar-hide flex w-full items-center justify-between overflow-x-scroll p-2">
              <div className="flex items-center gap-10">
                <AssetDialogPopover selectedTab={TraderType.SPOT}>
                  <div className="hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded px-2 py-1">
                    <div className="relative size-10">
                      <Image
                        src={token?.metadata.image ?? undefined}
                        alt=""
                        width={36}
                        height={36}
                        className="absolute-center size-9 rounded-full border"
                      />
                      {token?.pool.market && (
                        <>
                          <CurveIndicator
                            size={40}
                            opacity={0.6}
                            borderSize={3}
                            colors={colorMap[getMarketDef(token.pool.market)]}
                            percent={token.pool.curve_percent}
                          />

                          <Image
                            alt=""
                            src={marketImageMap[getMarketDef(token.pool.market)]}
                            className="absolute right-0.5 bottom-0.5 z-10 size-3 shrink-0 rounded-full border-2"
                          />
                        </>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <p className="text-base font-medium">{token?.metadata.symbol}</p>
                        <p className="text-muted-foreground text-xs">{token?.metadata.name}</p>
                        <CopyButton text={tokenAddress} size={12} />
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-positive-foreground">
                          {getTimeDifference(Number(token?.metadata.created_time))}
                        </p>
                        <div className="flex items-center gap-1.5">
                          <a
                            onClick={(e) => e.stopPropagation()}
                            target="_blank"
                            rel="noopener,noreferer"
                            href={`https://pump.fun/coin/${tokenAddress}`}
                          >
                            <Pill className="stroke-muted-foreground hover:stroke-foreground size-2.5" />
                          </a>
                          {token?.metadata.twitter && (
                            <a
                              onClick={(e) => e.stopPropagation()}
                              target="_blank"
                              rel="noopener,noreferer"
                              href={token.metadata.twitter}
                            >
                              <Image
                                src="/X.svg"
                                alt=""
                                width={16}
                                height={16}
                                className="stroke-muted-foreground hover:stroke-foreground size-2.5"
                              />
                            </a>
                          )}
                          {token?.metadata.telegram && (
                            <a
                              onClick={(e) => e.stopPropagation()}
                              target="_blank"
                              rel="noopener,noreferer"
                              href={token.metadata.telegram}
                            >
                              <Telescope className="stroke-muted-foreground hover:stroke-foreground size-2.5" />
                            </a>
                          )}
                          {token?.metadata.website && (
                            <a
                              target="_blank"
                              rel="noopener,noreferer"
                              href={token.metadata.website}
                            >
                              <Globe className="stroke-muted-foreground hover:stroke-foreground size-2.5" />
                            </a>
                          )}

                          <a
                            onClick={(e) => e.stopPropagation()}
                            target="_blank"
                            rel="noopener,noreferer"
                            className="text-muted-foreground! group group-hover:text-foreground! flex items-center text-xs"
                            href={`https://x.com/search?q=${tokenAddress}&src=typed_query&f=live`}
                          >
                            <Search className="group-hover:stroke-foreground size-2.5" /> CA
                          </a>
                        </div>
                      </div>
                    </div>

                    <ChevronDown />
                  </div>
                </AssetDialogPopover>

                <div className="flex items-center gap-5">
                  <div className="text-xs">
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                          MCap
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        Market Capitalization
                      </TooltipContent>
                    </Tooltip>

                    <p className="font-medium">
                      {formatCurrency(token?.pool.market_cap, { abbreviate: true })}
                    </p>
                  </div>

                  <div className="text-xs">
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                          Price
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">Token Price</TooltipContent>
                    </Tooltip>
                    <p className="font-medium">
                      {formatCurrency(token?.pool.price, { abbreviate: true, precision: 4 })}
                    </p>
                  </div>

                  <div className="text-xs">
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                          Liquidity
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        Total liquidity in the pool
                      </TooltipContent>
                    </Tooltip>
                    <p
                      className={cn(
                        "font-medium",
                        token?.pool.liquidity && token.pool.liquidity < 500_000_000
                          ? "text-alert-foreground"
                          : "text-foreground"
                      )}
                    >
                      {formatCurrency(token?.pool.liquidity, { abbreviate: true })}
                    </p>
                  </div>

                  <div className="text-xs">
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                          Supply
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        Total Supply of the token
                      </TooltipContent>
                    </Tooltip>
                    <p className="font-medium">
                      {formatCurrency(token?.pool.supply, { abbreviate: true })}
                    </p>
                  </div>

                  <div className="text-xs">
                    <p className="text-muted-foreground whitespace-nowrap opacity-60">
                      Global Fees Paid
                    </p>
                    <div className="flex items-center gap-1 font-medium text-red-500">
                      <Image
                        src="/Solana.svg"
                        alt=""
                        width={12}
                        height={12}
                        className="size-3 shrink-0 rounded-full border"
                      />
                      {formatAmount(token?.pool.global_fees, { abbreviate: true })}
                    </div>
                  </div>

                  {token?.pool.curve_percent !== 100 && (
                    <div className="text-xs">
                      <Tooltip>
                        <TooltipTrigger>
                          <div className="text-muted-foreground underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                            B. Curve
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[300px]">
                          Bonding Curve Percentage
                        </TooltipContent>
                      </Tooltip>
                      <p className="font-medium">
                        <Cell value={token?.pool.curve_percent} percentage colorCoded={false} />
                      </p>
                    </div>
                  )}

                  <Tooltip>
                    <TooltipTrigger>
                      <div className="ml-1 flex items-center gap-1.5 font-medium">
                        <Crown className="stroke-alert-foreground size-4" />
                        {isDevInfoLoading ? (
                          <Skeleton className="h-4 w-4" />
                        ) : (
                          <p>{devInfo?.migrated}</p>
                        )}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Dev Migrations</p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                <FeatureEnabled featureFlag="DEV_ENV">
                  <div className="flex items-center gap-2 p-2.5 font-medium text-red-500">
                    <Share className="size-4" />
                    <p className="whitespace-nowrap">Share PnL</p>
                  </div>
                </FeatureEnabled>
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
                <Button variant="ghost" size="icon" onClick={handleClick}>
                  <Star
                    className={cn(
                      "size-6",
                      isFavorite
                        ? "stroke-primary"
                        : "stroke-muted-foreground hover:stroke-foreground"
                    )}
                  />
                </Button>

                <FeatureEnabled featureFlag="DEV_ENV">
                  <Button variant="ghost" size="icon">
                    <Settings2 className="size-6 stroke-red-500" />
                  </Button>
                </FeatureEnabled>
              </div>
            </Card>

            {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}
            <ResizableDiv
              initialHeight={550}
              minHeight={200}
              maxHeight={890}
              persistKey="trade-spot"
            >
              <div className="flex h-full gap-1 pb-2">
                <Card className="flex-1">
                  {isTokenLoading ? (
                    <Loader contained />
                  ) : (
                    token && (
                      <TVChartContainer
                        spot
                        symbolName={`${token.metadata.symbol}:${tokenAddress}:${token.pool.address}:${token.metadata.decimals}`}
                      />
                    )
                  )}
                </Card>

                <Card>
                  <TradesPanel />
                </Card>
              </div>
            </ResizableDiv>

            <Tables token={token} />
          </section>

          <section id="right" className="flex min-h-0 w-[364px] flex-col gap-1">
            <div className="bg-card col-span-4 flex rounded-md border py-2">
              <div className="flex-1 space-y-1 px-2 text-center">
                <p className="text-muted-foreground">Bought</p>
                <Cell value={walletStats.bought} />
              </div>
              <Separator orientation="vertical" />
              <div className="flex-1 space-y-1 px-2 text-center">
                <p className="text-muted-foreground">Holdings</p>
                <Cell value={walletStats.holdings} colorCoded={false} />
              </div>
              <Separator orientation="vertical" />
              <div className="flex-1 space-y-1 px-2 text-center">
                <p className="text-muted-foreground">Sold</p>
                <Cell value={walletStats.sold} />
              </div>
              <Separator orientation="vertical" />
              <div className="flex-1 space-y-1 px-2 text-center whitespace-nowrap">
                <p className="text-muted-foreground">PnL</p>
                <Cell value={walletStats.pnl} /> (<Cell value={walletStats.roi} percentage />)
              </div>
            </div>

            <BuySellWidget token={token} />

            <VolumeInsights tokenAddress={tokenAddress} />

            <Card className="!p-0">
              <div className="flex items-center justify-between px-3 py-2">
                <p className="">Token Information</p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowTokenInfo(!showTokenInfo)}
                >
                  <ChevronDown
                    className={cn(
                      "stroke-muted-foreground hover:stroke-foreground size-6 transition-transform",
                      { "rotate-180": showTokenInfo }
                    )}
                  />
                </Button>
              </div>

              {showTokenInfo && (
                <>
                  <div className="grid grid-cols-3 gap-4 px-3 py-4">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          holders?.top_10_percent && holders.top_10_percent > 15
                            ? "text-destructive"
                            : "text-primary"
                        )}
                      >
                        <UserRoundCheck className="size-3" />
                        {isHoldersLoading ? (
                          <Skeleton className="h-5 w-12" />
                        ) : (
                          <p className="font-medium">{formatPercentage(holders?.top_10_percent)}</p>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs">Top 10 H.</p>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          holders?.dev_percent && holders.dev_percent > 25
                            ? "text-destructive"
                            : "text-primary"
                        )}
                      >
                        <ChefHat className="size-3" />
                        {isHoldersLoading ? (
                          <Skeleton className="h-5 w-12" />
                        ) : (
                          <p className="font-medium">{formatPercentage(holders?.dev_percent)}</p>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs">Dev H.</p>
                    </div>

                    <div
                      className={cn(
                        "flex flex-col items-center gap-1",
                        holders?.snipers_percent && holders.snipers_percent > 5
                          ? "text-destructive"
                          : "text-primary"
                      )}
                    >
                      <div className="flex items-center gap-1">
                        <Crosshair className="size-3" />
                        {isHoldersLoading ? (
                          <Skeleton className="h-5 w-12" />
                        ) : (
                          <p className="font-medium">
                            {formatPercentage(holders?.snipers_percent)}
                          </p>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs">Snipers</p>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          token?.pool.burnt && token.pool.burnt > 50
                            ? "text-positive"
                            : "text-destructive"
                        )}
                      >
                        <Flame className="size-3" />
                        <p className="font-medium">{formatPercentage(token?.pool.burnt)}</p>
                      </div>
                      <p className="text-muted-foreground text-xs">LP Burned</p>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1">
                        <UsersRound className="size-3" />
                        {isHoldersLoading ? (
                          <Skeleton className="h-5 w-12" />
                        ) : (
                          <p className="font-medium">
                            {formatAmount(holders?.holders, { abbreviate: true })}
                          </p>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs">Holders</p>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          token?.dex_paid ? "text-positive" : "text-destructive"
                        )}
                      >
                        <Store className={cn("size-3")} />
                        <p className="font-medium">{token?.dex_paid ? "Paid" : "Unpaid"}</p>
                      </div>
                      <p className="text-muted-foreground text-xs">Dex Paid</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-2 px-3 py-4">
                    <div className="space-y-2">
                      <div className="bg-card text-muted-foreground flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <File className="size-3" />
                          <Tooltip>
                            <TooltipTrigger>
                              <p>CA: {tokenAddress.slice(0, 26)}...</p>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Contract Address</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <CopyButton text={tokenAddress} />
                      </div>

                      <div className="bg-card text-muted-foreground flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <File className="size-3" />
                          <Tooltip>
                            <TooltipTrigger>
                              <p>DA: {token?.metadata.dev_address?.slice(0, 26)}...</p>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Developer Address</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <CopyButton text={token?.metadata.dev_address ?? ""} />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </Card>
          </section>
        </div>
      </div>
    </WebSocketClientProvider>
  )
}

const VolumeInsightsSkeleton = () => <Skeleton className="flex h-5 w-full" />

const VolumeInsights = ({ tokenAddress }: { tokenAddress: string }) => {
  const [timeframe, setTimeframe] = useState<TrendingTokenTimeframe>("24h")
  const [showVolumeInsights, setShowVolumeInsights] = useState(true)

  const { formatCurrency } = useCurrencyFormatter()

  const { data: stats, isLoading } = useGetTokenStats(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: timeframe,
  })

  return (
    <Card>
      <div className="flex items-center justify-between px-3 py-2">
        <p className="">Volume Insights</p>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowVolumeInsights(!showVolumeInsights)}
        >
          <ChevronDown
            className={cn(
              "stroke-muted-foreground hover:stroke-foreground size-6 transition-transform",
              { "rotate-180": showVolumeInsights }
            )}
          />
        </Button>
      </div>

      {showVolumeInsights && (
        <div className="flex flex-col gap-4 px-3 py-4">
          <div className="grid grid-cols-4 gap-2">
            <button
              className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
                "border-foreground/60": timeframe === "5m",
              })}
              onClick={() => setTimeframe("5m")}
            >
              <p className="text-xs">5m</p>

              {isLoading ? (
                <VolumeInsightsSkeleton />
              ) : (
                <Cell
                  value={stats?.price_change["5m"]}
                  percentage
                  decimals={2}
                  className="font-medium"
                />
              )}
            </button>
            <button
              onClick={() => setTimeframe("1h")}
              className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
                "border-foreground/60": timeframe === "1h",
              })}
            >
              <p className="text-xs">1h</p>
              {isLoading ? (
                <VolumeInsightsSkeleton />
              ) : (
                <Cell
                  value={stats?.price_change["1h"]}
                  percentage
                  decimals={2}
                  className="font-medium"
                />
              )}
            </button>
            <button
              onClick={() => setTimeframe("6h")}
              className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
                "border-foreground/60": timeframe === "6h",
              })}
            >
              <p className="text-xs">6h</p>
              {isLoading ? (
                <VolumeInsightsSkeleton />
              ) : (
                <Cell
                  value={stats?.price_change["6h"]}
                  percentage
                  decimals={2}
                  className="font-medium"
                />
              )}
            </button>
            <button
              onClick={() => setTimeframe("24h")}
              className={cn("hover:bg-accent rounded-md border p-1.5 text-center", {
                "border-foreground/60": timeframe === "24h",
              })}
            >
              <p className="text-xs">24h</p>
              {isLoading ? (
                <VolumeInsightsSkeleton />
              ) : (
                <Cell
                  value={stats?.price_change["24h"]}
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
                  <Cell value={stats?.volume} colorCoded={false} decimals={1} />
                )}
              </div>
              <div className="col-span-3 text-center">
                <p className="text-muted-foreground">Buys</p>
                {isLoading ? (
                  <VolumeInsightsSkeleton />
                ) : (
                  <p className="text-positive">
                    <span>{formatAmount(stats?.buys, { abbreviate: true, decimals: 0 })}</span>/
                    <span>{formatCurrency(stats?.bought, { abbreviate: true, decimals: 1 })}</span>
                  </p>
                )}
              </div>
              <div className="col-span-3 text-center">
                <p className="text-muted-foreground">Sells</p>
                {isLoading ? (
                  <VolumeInsightsSkeleton />
                ) : (
                  <p className="text-destructive">
                    <span> {formatAmount(stats?.sells, { abbreviate: true, decimals: 0 })}</span>/
                    <span>{formatCurrency(stats?.sold, { abbreviate: true, decimals: 1 })}</span>
                  </p>
                )}
              </div>
              <div className="col-span-2 text-end">
                <p className="text-muted-foreground">Net Vol</p>
                {isLoading ? <VolumeInsightsSkeleton /> : <Cell value={stats?.net_volume} />}
              </div>
            </div>
            <div className="bg-positive flex h-1 w-full justify-end rounded-full">
              <span
                className="bg-destructive flex h-full rounded-full"
                style={{
                  width: `${((stats?.sold ?? 0) / ((stats?.bought ?? 0) + (stats?.sold ?? 0))) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

export default SpotTradingPage
