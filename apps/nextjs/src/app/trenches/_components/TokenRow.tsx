import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { ChefHat, ChevronsRight, Crosshair, Ghost, UserRoundCheck } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { getMarketData } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { marketInfoMap, TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import CurveIndicator from "./CurveIndicator"
import { SpotAvatar } from "./SpotAvatar"
import SpotMetadata from "./SpotMetadata"

export const GRADUATED_COLORS = ["#E2AC4B", "#E1BA86", "#B27520"]

export const Badges = ({
  data,
  className,
  pageKey,
}: {
  data: TrenchData
  className?: string
  pageKey: TPageKey
}) => {
  const marketData = marketInfoMap[data.market]

  return (
    <div className={cn("flex w-full items-center justify-between", className)}>
      <div className="flex flex-wrap items-center gap-1.5">
        <Tooltip>
          <TooltipTrigger>
            <Badge
              variant="outline"
              className={cn("h-5", data.top_10_percent > 15 ? "text-destructive" : "text-primary")}
            >
              <UserRoundCheck className="size-3" />
              {formatPercentage(data.top_10_percent, { decimals: 0 })}
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Top 10 Holders</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger>
            <Badge
              variant="outline"
              className={cn("h-5", data.dev_percent > 25 ? "text-destructive" : "text-primary")}
            >
              <ChefHat className="size-3" />
              {formatPercentage(data.dev_percent, { decimals: 0 })}
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Dev Holding</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger>
            <Badge
              variant="outline"
              className={cn("h-5", data.snipers_percent > 5 ? "text-destructive" : "text-primary")}
            >
              <Crosshair className="size-3" />
              {formatPercentage(data.snipers_percent, { decimals: 0 })}
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Snipers</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger>
            <Badge
              variant="outline"
              className={cn("h-5", data.insiders_percent > 5 ? "text-destructive" : "text-primary")}
            >
              <Ghost className="size-3" />
              {formatPercentage(data.insiders_percent, { decimals: 0 })}
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Insiders</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING ? (
        <div className="absolute right-4 bottom-4 flex items-center gap-2">
          <Image
            alt=""
            src={marketData.image}
            className="absolute-center size-4 shrink-0 rounded-full border-2"
          />

          <div>
            <ChevronsRight className="size-3 stroke-[url(#grad)]" />

            <svg width="0" height="0" className="absolute-center">
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E2AC4B" />
                  <stop offset="50%" stopColor="#E1BA86" />
                  <stop offset="100%" stopColor="#B27520" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="relative">
            <CurveIndicator colors={GRADUATED_COLORS} percent={100} size={16} />

            <Image
              alt=""
              src={marketData.graduatedImage}
              className="absolute-center size-4 shrink-0 rounded-full border-2"
            />
          </div>
        </div>
      ) : (
        <BuyCell
          className="absolute right-4 bottom-4 lg:hidden lg:group-hover:flex 2xl:flex"
          pageKey={pageKey}
          trenchType={data.curve_status}
          isMigrating={data.curve_status === CurveStatus.GRADUATING && data.curve_percent === 100}
          token={{
            address: data.token_address,
            symbol: data.symbol ?? "",
            decimals: data.decimals,
          }}
        />
      )}
    </div>
  )
}

const TokenRow = ({ data, pageKey }: { data: TrenchData; pageKey: TPageKey }) => {
  const { formatCurrency } = useCurrencyFormatter()

  const volumeFormatted = useMemo(
    () => formatCurrency(data.volume, { abbreviate: true, decimals: 0 }),
    [data.volume, formatCurrency]
  )

  const router = useRouter()

  const redirectUrl = `/trade/spot?token=${data.token_address}`

  const marketData = useMemo(() => getMarketData(data.market), [data.market])

  const onMouseUp = (event: React.MouseEvent) => {
    if (event.button === 1) {
      window.open(redirectUrl, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(redirectUrl, "_blank")
    } else {
      router.push(redirectUrl)
    }
  }

  const Stats = () => (
    <div className="flex flex-col items-end gap-1 text-xs">
      <div className="flex flex-col items-end gap-1 2xl:flex-row 2xl:items-center 2xl:gap-3">
        <p className="text-foreground-tertiary 2xl:order-2">
          MC
          <span
            className={cn("font-semibold", {
              "text-[#76D1FC]": data.market_cap < 30_000,
              "text-positive": data.market_cap >= 30_000,
              "bg-gradient-to-br from-[#E2AC4B] via-[#E1BA86] to-[#B27520] bg-clip-text text-transparent":
                data.market_cap >= 150_000,
            })}
          >
            {" "}
            {formatCurrency(data.market_cap, { abbreviate: true })}
          </span>
        </p>
        <p className="text-foreground-tertiary">
          V<span className="text-foreground font-semibold"> {volumeFormatted}</span>
        </p>
      </div>

      <div className="flex flex-col items-end gap-1 2xl:flex-row 2xl:items-center 2xl:gap-3">
        <div className="text-foreground-tertiary flex items-center gap-1">
          F
          <Image alt="" width={12} height={12} src="/Solana.svg" />
          <span className="text-foreground">
            {" "}
            {formatAmount(data.global_fees, { precision: 2 })}
          </span>
        </div>

        <p className="text-foreground-tertiary">
          TXNs
          <span className="text-foreground"> {formatAmount(data.txns, { decimals: 0 })}</span>
        </p>

        <div className="bg-positive h-0.5 w-6 rounded-full" />
      </div>
    </div>
  )

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          onClick={handleClick}
          onMouseUp={onMouseUp}
          className={cn(
            "hover:bg-accent group relative flex w-full cursor-pointer flex-col gap-2 border-b px-4 pt-3 pb-4 transition-colors",
            {
              // "via-primary/10 animate-wave bg-gradient-to-r from-transparent to-transparent":
              //   data.curve_percent === 100 && data.trench === CurveStatus.GRADUATING,
            }
          )}
        >
          {data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING && (
            <div className="via-primary/20 animate-wave pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-transparent" />
          )}

          <div className="flex justify-between truncate">
            <div className="flex items-center gap-3 truncate">
              <SpotAvatar
                graduated={data.curve_status === CurveStatus.GRADUATED}
                address={data.token_address}
                token={data.symbol ?? ""}
                market={data.market}
                percent={data.curve_percent ?? 0}
                image={data.image_url}
              />

              <SpotMetadata data={data} pageKey={pageKey} />
            </div>

            <Stats />
          </div>

          <Badges data={data} className="flex 2xl:hidden" pageKey={pageKey} />
        </div>
      </TooltipTrigger>

      <TooltipContent side="top" className="relative">
        <div
          className="absolute inset-0 rounded-md opacity-40"
          style={{
            background:
              data.curve_status === CurveStatus.GRADUATED
                ? `linear-gradient(135deg, ${marketData.color.join(", ")})`
                : marketData.color[0],
          }}
        />
        {data.curve_status !== CurveStatus.GRADUATED ? (
          <p style={{ color: marketData.color[0] }} className="relative z-40">
            Bonding: {formatPercentage(data.curve_percent)}
          </p>
        ) : (
          <p>{marketData.label}</p>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

export default React.memo(TokenRow)
