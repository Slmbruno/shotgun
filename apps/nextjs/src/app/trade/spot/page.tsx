"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, ArrowLeft } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { useFavoriteAssets } from "./hooks"
import { useIsMobile } from "~/hooks/use-mobile"

import BuySellWidget from "./_components/BuySellWidget"
import SpotTradeHeader from "./_components/SpotTradeHeader"
import { SpotTradingViewChart } from "./_components/SpotTradingViewChart"
import Tables from "./_components/Tables"
import TokenInformation from "./_components/TokenInformation"
import TradesPanel from "./_components/TradesPanel"
import UserStats from "./_components/UserStats"
import VolumeInsights from "./_components/VolumeInsights"
import { WatchlistBar } from "./_components/WatchlistBar"
import { Card } from "~/components/Card"
import ResizableDiv from "~/components/ResizeableDiv"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatValueWithPrecision } from "@shotgun/utils/format"

import Loading from "~/app/loading"
import useSpotTradingStore from "./useSpotTradingStore"
import useWebsocketClient, { WebSocketClientProvider } from "./WebsocketClient"

function SpotTradingPageInner() {
  const [tokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault(
      localStorage.getItem("spot-token-address") ?? "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump"
    )
  )

  const [showTradesPanel, setShowTradesPanel] = useState(true)

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const realTimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const { initializeStore, resetStore } = useSpotTradingStore((s) => s.actions)

  const [showRuggedWarning, setShowRuggedWarning] = useState(tokenInfo?.risk.rugged === true)

  const [favoriteAssets] = useFavoriteAssets()
  const { subscribe, unsubscribe } = useWebsocketClient()

  useEffect(() => {
    const spotTokenAddress = localStorage.getItem("spot-token-address")

    if (tokenAddress && spotTokenAddress !== tokenAddress) {
      localStorage.setItem("spot-token-address", tokenAddress)
    }
  }, [tokenAddress])

  useEffect(() => {
    void initializeStore(tokenAddress)

    return () => {
      resetStore()
    }
  }, [tokenAddress, initializeStore, resetStore])

  useEffect(() => {
    subscribe(`token:${tokenAddress}`)

    return () => {
      unsubscribe(`token:${tokenAddress}`)
    }
  }, [subscribe, tokenAddress, unsubscribe])

  // next head doesn't work with app router
  // this seems to be the best way to set the title dynamically
  useEffect(() => {
    if (realTimeTokenInfo) {
      document.title = `$${formatValueWithPrecision(Number(realTimeTokenInfo.pool.price), 2)} | ${realTimeTokenInfo.metadata.symbol} | Shotgun.fun`
    }
  }, [realTimeTokenInfo])

  useEffect(() => {
    setShowRuggedWarning(realTimeTokenInfo?.risk.rugged === true)
  }, [realTimeTokenInfo?.risk.rugged])

  const isMobile = useIsMobile()

  useEffect(() => {
    setShowTradesPanel(!isMobile)
  }, [isMobile])

  if (isMobile) {
    return (
      <div className="relative flex size-full flex-col gap-1 overflow-y-auto p-1">
        <div className="flex flex-col gap-1">
          <SpotTradeHeader />

          {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}

          <div
            className="relative flex h-[400px] pb-2"
            onMouseEnter={() => setShowRuggedWarning(false)}
            onMouseLeave={() => setShowRuggedWarning(true)}
          >
            {realTimeTokenInfo?.risk.rugged === true && (
              <div
                className={cn(
                  "absolute inset-0 z-10 flex items-center justify-center bg-black/30 backdrop:blur-2xl",
                  { "-z-10 opacity-0": !showRuggedWarning }
                )}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="stroke-alert size-6" />
                  <p className="text-white">This token has been Rugged</p>
                </div>
              </div>
            )}

            <Card className="relative flex-1 overflow-visible">
              {tokenInfo ? <SpotTradingViewChart tokenInfo={tokenInfo} /> : <Loading />}
            </Card>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <BuySellWidget />
          <div>
            <Tables showTradesPanel={showTradesPanel} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {favoriteAssets.length > 0 && <WatchlistBar />}

      <div className="relative flex size-full gap-1 overflow-y-auto p-1">
        <section id="left" className="flex flex-1 flex-col gap-1 overflow-auto">
          <div className="flex flex-col gap-1">
            <SpotTradeHeader />

            {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}
            <ResizableDiv
              initialHeight={550}
              minHeight={200}
              maxHeight={890}
              persistKey="trade-spot"
            >
              <div
                className="relative flex h-full pb-2"
                onMouseEnter={() => setShowRuggedWarning(false)}
                onMouseLeave={() => setShowRuggedWarning(true)}
              >
                {realTimeTokenInfo?.risk.rugged === true && (
                  <div
                    className={cn(
                      "absolute inset-0 z-10 flex items-center justify-center bg-black/30 backdrop:blur-2xl",
                      { "-z-10 opacity-0": !showRuggedWarning }
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="stroke-alert size-6" />
                      <p className="text-white">This token has been Rugged</p>
                    </div>
                  </div>
                )}

                <Card className="relative flex-1 overflow-visible">
                  <div
                    className={cn(
                      "absolute top-1/2 z-40 h-6 w-3 -translate-y-1/2 place-content-center",
                      showTradesPanel ? "-right-2" : "right-0"
                    )}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          className="bg-background hover:bg-accent size-full rounded-md border"
                          onClick={() => setShowTradesPanel(!showTradesPanel)}
                        >
                          <ArrowLeft
                            size={8}
                            className={cn("mx-auto", { "rotate-180": showTradesPanel })}
                          />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="left">
                        {showTradesPanel ? "Collapse Trades Panel" : "Expand Trades Panel"}
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {tokenInfo ? <SpotTradingViewChart tokenInfo={tokenInfo} /> : <Loading />}
                </Card>

                <Card
                  className={cn(
                    "overflow-hidden transition-all duration-300 ease-in-out",
                    showTradesPanel ? "w-[310px] opacity-100" : "pointer-events-none w-0 opacity-0"
                  )}
                >
                  <TradesPanel />
                </Card>
              </div>
            </ResizableDiv>
          </div>

          <Tables showTradesPanel={showTradesPanel} />
        </section>

        <section id="right" className="hidden min-h-0 w-[364px] flex-col gap-1 lg:flex">
          <UserStats tokenAddress={tokenAddress} />
          <BuySellWidget />
          <VolumeInsights tokenAddress={tokenAddress} />
          <TokenInformation tokenAddress={tokenAddress} />
        </section>
      </div>
    </div>
  )
}

function SpotTradingPage() {
  return (
    <WebSocketClientProvider>
      <SpotTradingPageInner />
    </WebSocketClientProvider>
  )
}

export default SpotTradingPage
