import React, { useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { getMarketData } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import ATHBar from "~/app/trenches/_components/ATHBar"
import BuyCell from "~/app/trending/_components/TrendingTokensTable/BuyCell"

import { TopMoverData } from "@shotgun/types/top-movers"
import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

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
    <BuyCell
      className="absolute right-3 bottom-3 lg:hidden lg:group-hover:flex 2xl:flex"
      pageKey={pageKey}
      trenchType={data.curve_status}
      isMigrating={data.curve_status === CurveStatus.GRADUATING && data.curve_percent === 100}
      token={{
        address: data.token_address,
        symbol: data.symbol ?? "",
        decimals: data.decimals,
      }}
    />
  )
}

const TokenRow = ({ data, pageKey }: { data: TokenType; pageKey: TPageKey }) => {
  const { formatCurrency } = useCurrencyFormatter()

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
    <TokenRowContainer data={data}>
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
            devAddress={data.dev_address}
          />
          <SpotMetadata data={data} pageKey={pageKey} />
        </div>
        <Risk data={data} />
        <Stats data={data} volumeFormatted={volumeFormatted} />
      </div>
      <TokenBadges data={data} className="flex 2xl:hidden" />
      <div className="items-between flex gap-2">
        {athMarketCap > 0 && <ATHBar athPercent={athPercent} athMarketCap={athMarketCap} />}
        <div
          aria-hidden
          className="ml-auto hidden w-[112px] shrink-0 lg:group-hover:block 2xl:block"
        />
        <TokenBuy data={data} pageKey={pageKey} />
      </div>
    </TokenRowContainer>
  )
}

export default React.memo(TokenRow)
