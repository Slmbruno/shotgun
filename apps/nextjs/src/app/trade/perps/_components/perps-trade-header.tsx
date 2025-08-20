import React, { useMemo } from "react"
import { ChevronDown, Share2Icon, Star } from "lucide-react"
import { toast } from "sonner"

import { DerivedAsset, usePerpsFavoriteAssets } from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import AssetDialogPopover from "../../_components/AssetDialogPopover"
import { Card } from "~/components/Card"
import { Button, Image } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { getAssetLogoHyperliquid } from "../utils"

const PerpsTradeHeader = ({ asset }: { asset: DerivedAsset }) => {
  const { formatCurrency } = useCurrencyFormatter()

  const [favoriteAssets, setFavoriteAssets] = usePerpsFavoriteAssets()

  const isDesktop = useIsDesktop()

  const isFavorite = useMemo(
    () => favoriteAssets.some((a) => a === asset.name),
    [favoriteAssets, asset.name]
  )

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isFavorite) {
      setFavoriteAssets((prev) => prev.filter((a) => a !== asset.name))
    } else {
      setFavoriteAssets((prev) => [...prev, asset.name])
    }
  }

  if (isDesktop)
    return (
      <Card className="scrollbar-hide flex w-full items-center justify-between overflow-x-scroll p-2">
        <div className="flex items-center gap-10">
          <AssetDialogPopover selectedTab={TraderType.PERPS}>
            <button className="group hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded px-2 py-1">
              <Image className="size-8" src={getAssetLogoHyperliquid(asset.name)} />
              <span className="text-base font-semibold whitespace-nowrap">{asset.name}-USD</span>
              <ChevronDown className="stroke-foreground-tertiary group-hover:stroke-foreground ml-auto h-5 w-5 shrink-0" />
            </button>
          </AssetDialogPopover>

          <div className="flex items-center gap-5">
            <div>
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Current Price
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  Latest price of futures contract
                </TooltipContent>
              </Tooltip>
              <div>{formatCurrency(asset.markPx)}</div>
            </div>
            <div>
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Oracle Price
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  Real-time price from external price feed
                </TooltipContent>
              </Tooltip>
              <div>{formatCurrency(asset.oraclePx)}</div>
            </div>
            <div>
              <div className="text-foreground-tertiary text-xs whitespace-nowrap opacity-60">
                24h Volume
              </div>
              <div>{formatCurrency(asset.dayNtlVlm)}</div>
            </div>
            <div>
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Open Interest
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  The total outstanding position of all users on this contract
                </TooltipContent>
              </Tooltip>
              <div>{formatCurrency(asset.openInterest)}</div>
            </div>
            <div>
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Funding Rate
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  The hourly rate at which longs pay shorts (if negative, shorts pay longs)
                </TooltipContent>
              </Tooltip>
              <div
                className={cn("text-foreground", {
                  "text-destructive": Number(asset.funding) < 0,
                  "text-positive": Number(asset.funding) > 0,
                })}
              >
                {(Number(asset.funding) * 100).toPrecision(3)}%
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  void navigator.clipboard.writeText(window.location.href)
                  toast.success("Copied to clipboard")
                }}
              >
                <Share2Icon className="stroke-foreground-secondary size-6" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Share</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleClick}>
                <Star
                  className={cn(
                    "size-6",
                    isFavorite
                      ? "stroke-primary-yellow fill-primary-yellow"
                      : "stroke-foreground-secondary hover:stroke-primary-yellow"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isFavorite ? "Remove from watchlist" : "Add to watchlist"}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </Card>
    )

  return (
    <div className="border-b pb-1">
      <div className="flex h-14 items-center justify-between gap-2">
        <AssetDialogPopover selectedTab={TraderType.PERPS}>
          <button className="group hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded px-2 py-1">
            <Image className="size-8" src={getAssetLogoHyperliquid(asset.name)} />
            <span className="text-base font-semibold whitespace-nowrap">{asset.name}-USD</span>
            <ChevronDown className="stroke-foreground-tertiary group-hover:stroke-foreground ml-auto h-5 w-5 shrink-0" />
          </button>
        </AssetDialogPopover>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              void navigator.clipboard.writeText(window.location.href)
              toast.success("Copied to clipboard")
            }}
          >
            <Share2Icon className="stroke-foreground-tertiary size-6" />
          </Button>

          <Button variant="ghost" size="icon" onClick={handleClick}>
            <Star
              className={cn(
                "size-6",
                isFavorite ? "stroke-primary" : "stroke-foreground-tertiary hover:stroke-foreground"
              )}
            />
          </Button>
        </div>
      </div>

      <div className="scrollbar-hide flex items-center gap-5 overflow-x-auto px-2 text-xs">
        <div>
          <div className="text-foreground-tertiary whitespace-nowrap opacity-60">Current Price</div>
          <div>{formatCurrency(asset.markPx)}</div>
        </div>
        <div>
          <div className="text-foreground-tertiary whitespace-nowrap opacity-60">Oracle Price</div>
          <div>{formatCurrency(asset.oraclePx)}</div>
        </div>
        <div>
          <div className="text-foreground-tertiary whitespace-nowrap opacity-60">24h Volume</div>
          <div>{formatCurrency(asset.dayNtlVlm)}</div>
        </div>
        <div>
          <div className="text-foreground-tertiary whitespace-nowrap opacity-60">Open Interest</div>

          <div>{formatCurrency(asset.openInterest)}</div>
        </div>
        <div>
          <div className="text-foreground-tertiary whitespace-nowrap opacity-60">Funding Rate</div>

          <div
            className={cn("text-foreground", {
              "text-destructive": Number(asset.funding) < 0,
              "text-positive": Number(asset.funding) > 0,
            })}
          >
            {(Number(asset.funding) * 100).toPrecision(3)}%
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerpsTradeHeader
