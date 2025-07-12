import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  ChefHat,
  ChevronsRight,
  Crown,
  Globe,
  Pill,
  Target,
  Telescope,
  Twitter,
  User2,
  UserRoundCheck,
} from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"
import { generateColorFromText } from "~/components/Identicon"
import { Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import {
  Market,
  marketColorMap,
  marketImageMap,
  marketLabelMap,
  TrenchData,
} from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import CurveIndicator from "./CurveIndicator"

export const GRADUATED_COLORS = ["#E2AC4B", "#E1BA86", "#B27520"]

export const SpotAvatar = ({
  token,
  market,
  percent,
  image,
  size = 58,
  address,
  graduated,
}: {
  token: string
  market: Market
  percent: number
  graduated: boolean
  size?: number
  image: string | undefined
  address: string | undefined
}) => {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <CurveIndicator
        colors={graduated ? GRADUATED_COLORS : marketColorMap[market]}
        percent={graduated ? 100 : percent}
        borderSize={1}
        size={size}
        opacity={0.6}
      />

      <Tooltip>
        <TooltipTrigger
          style={{
            width: size / 3.625,
            height: size / 3.625,
            background: `conic-gradient(from -90deg, ${marketColorMap[market][0]} 0%, ${marketColorMap[market][1]} 50%, ${marketColorMap[market][2]} 100%)`,
          }}
          className="absolute right-0 bottom-0 z-10 shrink-0 rounded-full"
        >
          <div className="relative p-2">
            <Image
              alt=""
              src={marketImageMap[market]}
              style={{ width: size / 3.9, height: size / 3.9 }}
              className="bg-background absolute-center right-0 bottom-0 z-10 size-full shrink-0 rounded-full"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{marketLabelMap[market]}</p>
        </TooltipContent>
      </Tooltip>

      {image ? (
        <Image
          alt=""
          src={image}
          className="absolute-center border-background size-[56px] shrink-0 rounded-full border"
          style={{ width: size - 2, height: size - 2 }}
        />
      ) : token.length > 0 ? (
        <div
          style={{ width: size - 2, height: size - 2 }}
          className="absolute-center border-background rounded-full border-2"
        >
          <p className="absolute-center text-muted-foreground text-4xl capitalize">
            {token.slice(0, 1)}
          </p>
        </div>
      ) : (
        <div
          style={{
            width: size - 2,
            height: size - 2,
            backgroundColor: generateColorFromText(address ?? ""),
          }}
          className="absolute-center border-background rounded-full border-2"
        >
          {/* <Image
            alt=""
            src="/Shotgun.Fun_Logomark_40x40.svg"
            className="absolute-center border-background size-[58px] shrink-0 rounded-full border"
            style={{
              width: size - 4,
              height: size - 4,
            }}
          /> */}
        </div>
      )}
    </div>
  )
}

const TokenRow = ({ data, pageKey }: { data: TrenchData; pageKey: TPageKey }) => {
  const router = useRouter()
  const { formatCurrency } = useCurrencyFormatter()

  const volumeFormatted = useMemo(
    () => formatCurrency(data.volume, { abbreviate: true, decimals: 0 }),
    [data.volume, formatCurrency]
  )

  const redirectUrl = `/trade/spot?token=${data.token_address}`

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

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          onMouseUp={onMouseUp}
          onClick={handleClick}
          className={cn(
            "hover:bg-accent relative flex w-full cursor-pointer items-center gap-3 border-b px-4 py-3 transition-colors",
            {
              // "via-primary/10 animate-wave bg-gradient-to-r from-transparent to-transparent":
              //   data.curve_percent === 100 && data.trench === CurveStatus.GRADUATING,
            }
          )}
        >
          {data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING && (
            <div className="via-primary/20 animate-wave absolute inset-0 bg-gradient-to-r from-transparent to-transparent" />
          )}
          <SpotAvatar
            graduated={data.curve_status === CurveStatus.GRADUATED}
            address={data.token_address}
            token={data.symbol ?? ""}
            market={data.market}
            percent={data.curve_percent ?? 0}
            image={data.image_url}
          />

          <div className="flex flex-1 flex-col gap-1.5 truncate">
            <div className="flex items-center justify-between gap-5 truncate">
              <div className="space-y-0.5 truncate">
                <div className="flex items-center gap-1 truncate">
                  <p className="truncate text-base">
                    {data.symbol ?? formatAddress(data.token_address)}{" "}
                    <span className="text-muted-foreground truncate">{data.name}</span>
                  </p>
                  <CopyButton text={data.token_address} size={12} />
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-positive-foreground">
                    {getTimeDifference(
                      data.curve_status === CurveStatus.GRADUATED
                        ? (data.migrated_time ?? 0) * 1000
                        : data.created_time * 1000,
                      undefined,
                      true
                    )}
                  </p>

                  <div className="flex items-center gap-2">
                    <a
                      target="_blank"
                      rel="noopener,noreferer"
                      href={`https://pump.fun/coin/${data.token_address}`}
                    >
                      <Pill className="stroke-muted-foreground size-3" />
                    </a>
                    {data.twitter && (
                      <a target="_blank" rel="noopener,noreferer" href={data.twitter}>
                        <Twitter className="stroke-muted-foreground size-3" />
                      </a>
                    )}
                    {data.telegram && (
                      <a target="_blank" rel="noopener,noreferer" href={data.telegram}>
                        <Telescope className="stroke-muted-foreground size-3" />
                      </a>
                    )}
                    {data.website && (
                      <a target="_blank" rel="noopener,noreferer" href={data.website}>
                        <Globe className="stroke-muted-foreground size-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <BuyCell
                pageKey={pageKey}
                trenchType={data.curve_status}
                isMigrating={
                  data.curve_status === CurveStatus.GRADUATING && data.curve_percent === 100
                }
                token={{
                  address: data.token_address,
                  symbol: data.symbol ?? "",
                  decimals: data.decimals,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Tooltip>
                  <TooltipTrigger>
                    <Badge
                      variant="outline"
                      className={cn(data.top_10_percent > 15 ? "text-destructive" : "text-primary")}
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
                      className={cn(data.dev_percent > 25 ? "text-destructive" : "text-primary")}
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
                      className={cn(data.snipers_percent > 5 ? "text-destructive" : "text-primary")}
                    >
                      <Target className="size-3" />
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
                      className={cn(data.dev_migrations < 1 ? "text-destructive" : "text-primary")}
                    >
                      <Crown className="size-3" />
                      {data.dev_migrations}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Dev Migrations</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="flex gap-2">
                <p className="text-muted-foreground">
                  V<span className="text-foreground font-semibold"> {volumeFormatted}</span>
                </p>
                <p className="text-muted-foreground">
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
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              {data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING ? (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Image
                      alt=""
                      src={marketImageMap[data.market]}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                    <CurveIndicator
                      colors={marketColorMap[data.market]}
                      percent={data.curve_percent}
                      size={16}
                      borderSize={1}
                      opacity={0.6}
                    />
                  </div>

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
                      src={marketImageMap[data.market]}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 text-xs">
                  <p className="text-muted-foreground flex items-center gap-1">
                    <User2 className="stroke-muted-foreground size-3" />
                    <span className="text-foreground">
                      {" "}
                      {formatAmount(data.txns, { decimals: 0 })}
                    </span>
                  </p>
                  <div className="text-muted-foreground flex items-center gap-1">
                    F
                    <Image alt="" width={12} height={12} src="/Solana.svg" />
                    <span className="text-foreground">
                      {" "}
                      {formatAmount(data.global_fees, { precision: 2 })}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    TXs
                    <span className="text-foreground">
                      {" "}
                      {formatAmount(data.txns, { decimals: 0 })}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </TooltipTrigger>

      <TooltipContent side="top" sideOffset={-36} className="relative">
        <div
          className="absolute inset-0 rounded-md opacity-40"
          style={{
            background:
              data.curve_status === CurveStatus.GRADUATED
                ? `linear-gradient(135deg, ${marketColorMap[data.market].join(", ")})`
                : marketColorMap[data.market][0],
          }}
        />
        {data.curve_status !== CurveStatus.GRADUATED ? (
          <p style={{ color: marketColorMap[data.market][0] }} className="relative z-40">
            Bonding: {formatPercentage(data.curve_percent)}
          </p>
        ) : (
          <p>{marketLabelMap[data.market]}</p>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

export default React.memo(TokenRow)
