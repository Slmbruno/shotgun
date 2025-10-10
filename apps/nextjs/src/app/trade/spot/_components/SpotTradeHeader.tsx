import { useMemo } from "react"
import { ChevronDown, Crown, Info, Settings2, Share, Share2Icon, Star } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"
import { toast } from "sonner"

import { useCurrencyFormatter, useSolPrice } from "@shotgun/hooks"

import AssetDialogPopover from "../../_components/AssetDialogPopover"
import { SpotAvatar } from "~/app/trenches/_components/SpotAvatar"
import TokenSocials from "~/app/trenches/_components/TokenSocials"
import { Card } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Cell } from "~/components/tableCells"
import { Button, Image, Separator, Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { Market } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useWatchlistStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useSpotTradingStore from "../useSpotTradingStore"
import TokenInformation from "./TokenInformation"
import VolumeInsights from "./VolumeInsights"

const SpotTradeHeader = () => {
  const [tokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault("9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump")
  )

  const { tokenInfo, realTimeTokenInfo } = useSpotTradingStore((s) => ({
    tokenInfo: s.tokenInfo,
    realTimeTokenInfo: s.realTimeTokenInfo,
  }))

  const watchlistTokens = useWatchlistStore((s) => s.tokens)
  const { addToken, removeToken } = useWatchlistStore((s) => s.actions)
  const { formatCurrency } = useCurrencyFormatter()
  const devInfo = useSpotTradingStore((s) => s.devInfo)
  const isDevInfoLoading = useSpotTradingStore((s) => s.isDevInfoLoading)

  const isDesktop = useIsDesktop()

  const isWatchlisted = useMemo(
    () => watchlistTokens.some((token) => token.address === tokenAddress),
    [watchlistTokens, tokenAddress]
  )

  const solPrice = useSolPrice(solanaApiBaseUrl)

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isWatchlisted) {
      removeToken(tokenAddress)
      return
    }

    await addToken(
      {
        address: tokenAddress,
        denom: tokenInfo?.metadata.symbol ?? "",
        poolAddress: tokenInfo?.pool.address ?? "",
      },
      solanaApiBaseUrl
    )
  }

  if (isDesktop) {
    return (
      <Card className="scrollbar-hide flex w-full shrink-0 items-center justify-between overflow-x-scroll p-2">
        <div className="flex items-center gap-10">
          <AssetDialogPopover selectedTab={TraderType.SPOT}>
            <div className="group hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded px-2 py-1">
              <SpotAvatar
                size={52}
                address={tokenAddress}
                devAddress={tokenInfo?.metadata.dev_address ?? null}
                token={tokenInfo?.metadata.symbol ?? ""}
                market={tokenInfo?.pool.market ?? Market.BOOP}
                percent={realTimeTokenInfo?.pool.curve_percent ?? 0}
                graduated={realTimeTokenInfo?.metadata.curve_status === CurveStatus.GRADUATED}
                image={tokenInfo?.metadata.image ?? undefined}
              />

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <p className="max-w-24 truncate text-base font-medium">
                    {realTimeTokenInfo?.metadata.symbol}
                  </p>
                  <CopyButton text={tokenAddress} size={12} />
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-positive">
                    {getTimeDifference(Number(realTimeTokenInfo?.metadata.created_time))}
                  </p>

                  {realTimeTokenInfo?.metadata && (
                    <TokenSocials
                      key={realTimeTokenInfo.metadata.address}
                      data={realTimeTokenInfo.metadata}
                    />
                  )}
                </div>
              </div>

              <ChevronDown className="stroke-foreground-tertiary group-hover:stroke-foreground" />
            </div>
          </AssetDialogPopover>

          <div className="flex w-full items-center gap-5">
            <div className="text-xs">
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    MCap
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">Market Capitalization</TooltipContent>
              </Tooltip>

              <p className="font-medium">
                {formatCurrency(realTimeTokenInfo?.pool.market_cap, {
                  abbreviate: true,
                  precision: 2,
                })}
              </p>
            </div>

            <div className="text-xs">
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Price
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">Token Price</TooltipContent>
              </Tooltip>
              <p className="font-medium">
                {formatCurrency(realTimeTokenInfo?.pool.price, {
                  abbreviate: true,
                  precision: 3,
                })}
              </p>
            </div>

            <div className="text-xs">
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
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
                  realTimeTokenInfo?.pool.liquidity && realTimeTokenInfo.pool.liquidity < 5_000
                    ? "text-alert-foreground"
                    : "text-foreground"
                )}
              >
                {formatCurrency(realTimeTokenInfo?.pool.liquidity, {
                  abbreviate: true,
                  precision: 2,
                })}
              </p>
            </div>

            <div className="text-xs">
              <Tooltip>
                <TooltipTrigger>
                  <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                    Supply
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">Total Supply of the token</TooltipContent>
              </Tooltip>
              <p className="font-medium">
                {formatAmount(realTimeTokenInfo?.pool.supply, {
                  abbreviate: true,
                  precision: 2,
                })}
              </p>
            </div>

            <div className="text-xs">
              <p className="text-foreground-tertiary whitespace-nowrap opacity-60">
                Global Fees Paid
              </p>
              <div className="flex items-center gap-1 font-medium">
                <Image
                  src="/Solana.svg"
                  alt=""
                  width={12}
                  height={12}
                  className="size-3 shrink-0 rounded-full border"
                />
                {formatAmount(
                  realTimeTokenInfo &&
                    realTimeTokenInfo.global_fees.t + realTimeTokenInfo.global_fees.p,
                  {
                    abbreviate: true,
                    precision: 2,
                  }
                )}
              </div>
            </div>

            {realTimeTokenInfo?.metadata.curve_status !== CurveStatus.GRADUATED && (
              <div className="text-xs">
                <Tooltip>
                  <TooltipTrigger>
                    <div className="text-foreground-tertiary underline-offset-1.5 text-xs whitespace-nowrap underline decoration-dotted opacity-60">
                      B. Curve
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[300px]">
                    Bonding Curve Percentage
                  </TooltipContent>
                </Tooltip>
                <p className="font-medium">
                  <Cell
                    value={realTimeTokenInfo?.pool.curve_percent}
                    percentage
                    colorCoded={false}
                  />
                </p>
              </div>
            )}

            <Tooltip>
              <TooltipTrigger>
                <div className="ml-1 flex items-center gap-1.5 font-medium">
                  <Crown className="stroke-alert-foreground size-4" />
                  {isDevInfoLoading ? <Skeleton className="h-4 w-4" /> : <p>{devInfo?.migrated}</p>}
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
                    isWatchlisted
                      ? "stroke-primary-yellow fill-primary-yellow"
                      : "stroke-foreground-secondary hover:stroke-primary-yellow"
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}</p>
            </TooltipContent>
          </Tooltip>

          <FeatureEnabled featureFlag="DEV_ENV">
            <Button variant="ghost" size="icon">
              <Settings2 className="size-6 stroke-red-500" />
            </Button>
          </FeatureEnabled>
        </div>
      </Card>
    )
  }

  return (
    <div className="border-b pb-1">
      <div className="flex items-center justify-between gap-2">
        <AssetDialogPopover selectedTab={TraderType.SPOT}>
          <div className="group hover:bg-accent flex cursor-pointer items-center gap-2.5 rounded px-2 py-1">
            <SpotAvatar
              size={36}
              devAddress={tokenInfo?.metadata.dev_address ?? null}
              address={tokenAddress}
              token={tokenInfo?.metadata.symbol ?? ""}
              market={tokenInfo?.pool.market ?? Market.BOOP}
              percent={realTimeTokenInfo?.pool.curve_percent ?? 0}
              graduated={realTimeTokenInfo?.metadata.curve_status === CurveStatus.GRADUATED}
              image={tokenInfo?.metadata.image ?? undefined}
            />

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <p className="text-base font-medium">{realTimeTokenInfo?.metadata.symbol}</p>
                <CopyButton text={tokenAddress} size={12} />
              </div>
              <div className="flex items-center gap-2">
                <p className="text-positive">
                  {getTimeDifference(Number(realTimeTokenInfo?.metadata.created_time))}
                </p>

                {realTimeTokenInfo?.metadata && (
                  <TokenSocials
                    key={realTimeTokenInfo.metadata.address}
                    data={realTimeTokenInfo.metadata}
                  />
                )}
              </div>
            </div>

            <ChevronDown className="stroke-foreground-tertiary group-hover:stroke-foreground" />
          </div>
        </AssetDialogPopover>

        <div className="flex items-center gap-1">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon">
                <Info className="stroke-foreground-tertiary size-6" />
              </Button>
            </DrawerTrigger>

            <DrawerContent className="h-[calc(100dvh-25%)]">
              <DrawerHeader>
                <DrawerTitle>Volume Insights</DrawerTitle>
              </DrawerHeader>
              <VolumeInsights />

              <Separator />

              <p className="p-4 text-sm font-medium">Token Information</p>
              <TokenInformation tokenAddress={tokenAddress} />
            </DrawerContent>
          </Drawer>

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
                isWatchlisted
                  ? "stroke-primary"
                  : "stroke-foreground-tertiary hover:stroke-foreground"
              )}
            />
          </Button>
        </div>
      </div>

      <div className="scrollbar-hide flex items-center gap-5 overflow-x-auto px-2">
        <div className="text-xs">
          <div className="text-foreground-tertiary text-xs whitespace-nowrap underline decoration-dotted opacity-60">
            MCap
          </div>

          <p className="font-medium">
            {formatCurrency(realTimeTokenInfo?.pool.market_cap, {
              abbreviate: true,
              precision: 2,
            })}
          </p>
        </div>

        <div className="text-xs">
          <div className="text-foreground-tertiary text-xs whitespace-nowrap opacity-60">Price</div>

          <p className="font-medium">
            {formatCurrency(realTimeTokenInfo?.pool.price, {
              abbreviate: true,
              precision: 3,
            })}
          </p>
        </div>

        <div className="text-xs">
          <div className="text-foreground-tertiary text-xs whitespace-nowrap opacity-60">
            Liquidity
          </div>

          <p
            className={cn(
              "font-medium",
              realTimeTokenInfo?.pool.liquidity && realTimeTokenInfo.pool.liquidity < 5_000
                ? "text-alert-foreground"
                : "text-foreground"
            )}
          >
            {formatCurrency(realTimeTokenInfo?.pool.liquidity, {
              abbreviate: true,
              precision: 2,
            })}
          </p>
        </div>

        <div className="text-xs">
          <div className="text-foreground-tertiary text-xs whitespace-nowrap opacity-60">
            Supply
          </div>

          <p className="font-medium">
            {formatAmount(realTimeTokenInfo?.pool.supply, {
              abbreviate: true,
              precision: 2,
            })}
          </p>
        </div>

        <div className="text-xs">
          <p className="text-foreground-tertiary whitespace-nowrap opacity-60">Global Fees Paid</p>
          <div className="flex items-center gap-1 font-medium">
            <Image
              src="/Solana.svg"
              alt=""
              width={12}
              height={12}
              className="size-3 shrink-0 rounded-full border"
            />
            {formatAmount(
              Number(
                realTimeTokenInfo &&
                  realTimeTokenInfo.global_fees.t + realTimeTokenInfo.global_fees.p
              ) / Number(solPrice.data?.price),
              {
                abbreviate: true,
                precision: 2,
              }
            )}
          </div>
        </div>

        {realTimeTokenInfo?.pool.curve_percent !== 100 && (
          <div className="text-xs">
            <div className="text-foreground-tertiary text-xs whitespace-nowrap opacity-60">
              B. Curve
            </div>

            <p className="font-medium">
              <Cell value={realTimeTokenInfo?.pool.curve_percent} percentage colorCoded={false} />
            </p>
          </div>
        )}

        <div className="ml-1 flex items-center gap-1.5 font-medium">
          <Crown className="stroke-alert-foreground size-4" />
          {isDevInfoLoading ? <Skeleton className="h-4 w-4" /> : <p>{devInfo?.migrated}</p>}
        </div>
      </div>
    </div>
  )
}

export default SpotTradeHeader
