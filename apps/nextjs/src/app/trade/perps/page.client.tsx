"use client"

import React, { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowUpRight, BarChartBig, BookOpen, StarIcon, X } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { useCurrencyFormatter } from "@shotgun/hooks"
import {
  useHyperliquidAddressWithFallback,
  useHyperliquidAssets,
  usePerpsFavoriteAssets,
} from "~/app/trade/perps/_hooks"

import ActionsContainer from "./_components/actions-container"
import OrderbookListing from "./_components/order-books-listing"
import PerpsTradeHeader from "./_components/perps-trade-header"
import AccountTable from "~/app/trade/perps/_components/account-table"
import { Card } from "~/components/Card"
import ResizableDiv from "~/components/ResizeableDiv"
import TVChartContainer from "~/components/TVChartContainer"
import { buttonVariants } from "~/components/ui/Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

export default function TradeClient() {
  const [selectedAsset, setSelectedAsset] = useQueryState(
    "asset",
    parseAsString.withDefault(localStorage.getItem("perps-asset") ?? "BTC")
  )

  const [mobileView, setMobileView] = useState<"markets" | "order-book">("markets")
  const [showOrderBookListing, setShowOrderBookListing] = useState(false)
  const [favoriteAssets, setFavoriteAssets] = usePerpsFavoriteAssets()

  const userAddress = useHyperliquidAddressWithFallback()

  const isDesktop = useIsDesktop()

  const hyperliquidAssets = useHyperliquidAssets()

  const derivedAsset = useMemo(() => {
    return (
      hyperliquidAssets.find((entry) => entry.name === selectedAsset) ??
      hyperliquidAssets[0] ??
      null
    )
  }, [hyperliquidAssets, selectedAsset])

  // Ensure asset is always in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    if (!urlParams.get("asset")) {
      const fallbackAsset = localStorage.getItem("perps-asset") ?? "BTC"
      void setSelectedAsset(fallbackAsset)
    }

    const perpsAsset = localStorage.getItem("perps-asset")

    if (selectedAsset && perpsAsset !== selectedAsset) {
      localStorage.setItem("perps-asset", selectedAsset)
    }
  }, [selectedAsset, setSelectedAsset])

  // next head doesn't work with app router
  // this seems to be the best way to set the title dynamically
  useEffect(() => {
    if (derivedAsset) {
      document.title = `${new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(Number(derivedAsset.midPx))} | ${derivedAsset.name} | Shotgun.fun`
    }
  }, [derivedAsset])

  const { formatCurrency } = useCurrencyFormatter()

  const favoriteAssetsWithCtx = useMemo(() => {
    return favoriteAssets.map((asset) => {
      return {
        name: asset,
        ctx: hyperliquidAssets.find((entry) => entry.name === asset),
      }
    })
  }, [favoriteAssets, hyperliquidAssets])

  // TODO: return null for now. handle this later if needed
  if (!derivedAsset) return null

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="hidden items-center gap-x-3 border-y px-6 py-1 lg:flex">
        <StarIcon className="stroke-primary-yellow fill-primary-yellow size-3" />

        {favoriteAssetsWithCtx.map((asset) => {
          if (!asset.ctx) return null

          const priceChange =
            (Number(asset.ctx.midPx) - Number(asset.ctx.prevDayPx)) / Number(asset.ctx.midPx)

          return (
            <div
              key={asset.name}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "group cursor-pointer px-2 text-xs"
              )}
              onClick={() => setSelectedAsset(asset.name)}
            >
              <p className="group-hover:underline">{asset.name}</p>
              <div className="text-foreground-tertiary ml-1 flex gap-2 font-medium">
                {formatCurrency(asset.ctx.midPx)}
                <div
                  className={cn("flex items-center gap-1", {
                    "text-destructive": Number(priceChange) < 0,
                    "text-positive": Number(priceChange) > 0,
                  })}
                >
                  <ArrowUpRight
                    className={cn("size-3", {
                      "rotate-90": Number(priceChange) < 0,
                    })}
                  />
                  {formatPercentage(Math.abs(priceChange) * 100)}
                </div>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="opacity-0 group-hover:opacity-100"
                      onClick={() => {
                        setFavoriteAssets(favoriteAssets.filter((a) => a !== asset.name))
                      }}
                    >
                      <X className="stroke-foreground-secondary hover:stroke-foreground size-3" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Remove {asset.name} from watchlist</TooltipContent>
                </Tooltip>
              </div>
            </div>
          )
        })}
      </div>

      {isDesktop ? (
        <div className="grid min-w-0 flex-1 grid-cols-[1fr_364px] gap-1 overflow-y-auto p-1">
          <div className="flex h-full min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-col gap-1">
              <PerpsTradeHeader asset={derivedAsset} />

              {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}
              <ResizableDiv
                initialHeight={500}
                minHeight={200}
                maxHeight={890}
                persistKey="trade-perps"
              >
                <Card className="relative flex h-full">
                  <div className="relative flex-1 overflow-visible">
                    <div
                      className={cn(
                        "absolute top-1/2 z-40 h-6 w-3 -translate-y-1/2 place-content-center",
                        showOrderBookListing ? "-right-2" : "right-0"
                      )}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="bg-background hover:bg-accent size-full rounded-md border"
                            onClick={() => setShowOrderBookListing(!showOrderBookListing)}
                          >
                            <ArrowLeft
                              size={8}
                              className={cn("mx-auto", { "rotate-180": showOrderBookListing })}
                            />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          {showOrderBookListing ? "Collapse Order Book" : "Expand Order Book"}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <TVChartContainer symbolName={`${derivedAsset.name}:${userAddress}`} />
                  </div>

                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300 ease-in-out",
                      showOrderBookListing
                        ? "w-[310px] border-l opacity-100"
                        : "pointer-events-none w-0 opacity-0"
                    )}
                  >
                    <OrderbookListing coin={derivedAsset.name} />
                  </div>
                </Card>
              </ResizableDiv>
            </div>

            <div className="h-[400px]">
              <AccountTable onAssetClick={setSelectedAsset} />
            </div>
          </div>

          <Card className="h-full">
            <ActionsContainer
              key={derivedAsset.name}
              assetName={derivedAsset.name}
              maxLeverage={derivedAsset.maxLeverage}
              szDecimals={derivedAsset.szDecimals}
              assetId={derivedAsset.id}
            />
          </Card>
        </div>
      ) : (
        <>
          <PerpsTradeHeader asset={derivedAsset} />

          {mobileView === "markets" ? (
            <div className="flex h-full min-h-0 flex-1 flex-col">
              <TVChartContainer symbolName={`${derivedAsset.name}:${userAddress}`} />
            </div>
          ) : (
            <div className="flex h-full min-h-0 flex-1 flex-col">
              <OrderbookListing coin={derivedAsset.name} />
            </div>
          )}

          {/* TODO: mobile - this overflow auto should be removed and we probably want cards instead of a table */}
          <div className="flex h-[200px] flex-col overflow-auto border-t">
            <AccountTable onAssetClick={setSelectedAsset} />
          </div>

          <ActionsContainer
            key={derivedAsset.name}
            assetName={derivedAsset.name}
            maxLeverage={derivedAsset.maxLeverage}
            szDecimals={derivedAsset.szDecimals}
            assetId={derivedAsset.id}
          />

          {/* mobile navigation bar */}
          <div className="bg-background inset-x-0 flex justify-between border-t">
            <button
              className={cn(
                "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                mobileView === "markets" && "text-primary"
              )}
              onClick={() => setMobileView("markets")}
            >
              <BarChartBig className="size-4" />
              Markets
            </button>

            <button
              className={cn(
                "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                mobileView === "order-book" && "text-primary"
              )}
              onClick={() => setMobileView("order-book")}
            >
              <BookOpen className="size-4" />
              Order Book
            </button>
          </div>
        </>
      )}
    </div>
  )
}
