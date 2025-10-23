import React, { useEffect, useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import BuyCell from "~/app/_trending/_components/TrendingTokensTable/BuyCell"
import ATHBar from "~/app/top-movers/_components/ATHBar"

import { OrderType } from "@shotgun/types/execution"
import { TopMoverData } from "@shotgun/types/top-movers"
import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { getMarketData } from "~/app/trade/spot/utils"
import { apiBaseUrl } from "~/constants"
import Migrating from "./Migrating"
import { SpotAvatar } from "./SpotAvatar"
import SpotMetadata from "./SpotMetadata"
import { TokenBadges } from "./TokenBadges"
import Risk from "./TokenRisk"
import TokenRowContainer from "./TokenRowContainer"
import Stats from "./TokenStats"

export const GRADUATED_COLORS = ["#E2AC4B", "#E1BA86", "#B27520"]

type TokenType = TrenchData | TopMoverData

const TokenBuy = ({ data, pageKey }: { data: TokenType; pageKey: TPageKey }) => {
  const marketData = useMemo(() => getMarketData(data.market), [data.market])

  return data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING ? (
    <Migrating className="absolute right-3 bottom-3" marketData={marketData} />
  ) : (
    <div className="absolute right-3 bottom-3 flex items-center gap-2 lg:hidden lg:group-hover:flex 2xl:flex">
      <Risk data={data} />

      <BuyCell
        pageKey={pageKey}
        trenchType={data.curve_status}
        isMigrating={data.curve_status === CurveStatus.GRADUATING && data.curve_percent === 100}
        token={{
          address: data.token_address,
          symbol: data.symbol ?? "",
          decimals: data.decimals,
          price: data.price,
          image: data.image_url,
        }}
      />
    </div>
  )
}

const PositionBadge = ({ position }: { position?: number }) => {
  if (typeof position !== "number") return null
  const place = position + 1
  if (place === 1) return <span className="text-2xl font-bold">🥇</span>
  if (place === 2) return <span className="text-2xl font-bold">🥈</span>
  if (place === 3) return <span className="text-2xl font-bold">🥉</span>
  return <span className="text-foreground text-sm">#{place} </span>
}

const TokenRow = ({
  data,
  pageKey,
  position,
}: {
  data: TokenType
  pageKey: TPageKey
  position?: number
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: userData } = useGetUserAccountQuery(apiBaseUrl)

  const containerRef = React.useRef<HTMLDivElement>(null)
  const prevDataRef = React.useRef<TokenType | null>(null)

  const txBatch = React.useCallback((orders: { side: OrderType; count: number }[]) => {
    const container = containerRef.current

    if (!container || !Array.isArray(orders)) return

    const h = container.offsetHeight
    const w = container.offsetWidth

    if (h === 0 || w === 0) return
    const th = Math.max(6, Math.min(12, h / 6))
    const total = orders.reduce((sum, o) => sum + o.count, 0)
    if (total < 1) return
    const step = h / (total + 1)
    let y = h - th
    for (const { side, count } of orders) {
      for (let i = 0; i < count; i++) {
        const el = document.createElement("div")
        el.className = `sweep ${side}`
        el.style.top = `${Math.max(0, y)}px`
        el.style.setProperty("--th", `${th}px`)
        el.style.setProperty("--endX", `${w + 140}px`)
        container.appendChild(el)
        el.addEventListener("animationend", () => el.remove(), { once: true })
        y -= step
      }
    }
  }, [])

  useEffect(() => {
    if (userData?.id !== "google-oauth2|116643643253713950842") return

    const prev = prevDataRef.current

    if (prev && prev.token_address === data.token_address) {
      const buysDiff = Math.max(0, (data.buys || 0) - (prev.buys || 0))
      const sellsDiff = Math.max(0, (data.sells || 0) - (prev.sells || 0))

      const timeouts = [0, 100, 200, 300, 400, 600, 900, 1500]

      if (buysDiff > 0 || sellsDiff > 0) {
        for (const timeout of timeouts) {
          setTimeout(() => {
            txBatch([
              { side: OrderType.BUY, count: Math.min(buysDiff, 4) },
              { side: OrderType.SELL, count: Math.min(sellsDiff, 4) },
            ])
          }, timeout)
        }
      }
    }
    prevDataRef.current = data
  }, [data, txBatch, userData?.id])

  const volumeFormatted = useMemo(
    () => formatCurrency(data.volume, { abbreviate: true, decimals: 0 }),
    [data.volume, formatCurrency]
  )
  const { athPercent, athMarketCap } = useMemo(() => {
    const isTopMover = "ath_market_cap" in data && "ath_price" in data
    const athPrice = isTopMover ? Math.max(data.price, data.ath_price) : 0
    const athPercent = isTopMover ? Math.min((data.price / athPrice) * 100, 100) : 0
    const athMarketCap = isTopMover ? Math.max(data.market_cap, data.ath_market_cap) : 0
    return { athPercent, athMarketCap }
  }, [data])

  return (
    <TokenRowContainer data={data} ref={containerRef}>
      {data.curve_percent === 100 && data.curve_status === CurveStatus.GRADUATING && (
        <div className="via-primary/20 animate-wave pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-transparent to-transparent" />
      )}

      <div className="flex justify-between truncate">
        <div className="flex items-center gap-3 truncate">
          <PositionBadge position={position} />
          <SpotAvatar
            graduated={data.curve_status === CurveStatus.GRADUATED}
            address={data.token_address}
            token={data.symbol ?? ""}
            market={data.market}
            percent={data.curve_percent ?? 0}
            image={data.image_url}
            devAddress={data.dev_address}
          />
          <SpotMetadata data={data} pageKey={pageKey} />
        </div>
        <Stats data={data} volumeFormatted={volumeFormatted} />
      </div>

      <TokenBadges data={data} className="flex 2xl:hidden" />

      <div className="flex justify-between gap-2">
        {athMarketCap > 0 && <ATHBar athPercent={athPercent} athMarketCap={athMarketCap} />}
        <div
          aria-hidden
          className="ml-auto hidden w-[132px] shrink-0 lg:group-hover:block 2xl:flex"
        />

        <TokenBuy data={data} pageKey={pageKey} />
      </div>
    </TokenRowContainer>
  )
}

export default React.memo(TokenRow)
