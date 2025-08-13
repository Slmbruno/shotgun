"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, ArrowLeft, BarChartBig, ChevronDown, List, Table } from "lucide-react"
import { parseAsString, parseAsStringEnum, useQueryState } from "nuqs"

import { useFavoriteAssets } from "./hooks"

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
import { Button } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatValueWithPrecision } from "@shotgun/utils/format"

import Loading from "~/app/loading"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useSpotTradingStore from "./useSpotTradingStore"
import useWebsocketClient, { WebSocketClientProvider } from "./WebsocketClient"

const DEFAULT_TOKEN_ADDRESS = "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump"

function SpotTradingPageInner() {
  const [tokenAddress, setTokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault(localStorage.getItem("spot-token-address") ?? DEFAULT_TOKEN_ADDRESS)
  )

  const [showTradesPanel, setShowTradesPanel] = useState(true)
  const [showVolumeInsights, setShowVolumeInsights] = useState(true)
  const [showTokenInfo, setShowTokenInfo] = useState(true)

  const [mobileView, setMobileView] = useQueryState(
    "mobileView",
    parseAsStringEnum(["trade", "transactions", "tables"]).withDefault("trade")
  )

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const realTimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const { initializeStore, resetStore } = useSpotTradingStore((s) => s.actions)

  const [showRuggedWarning, setShowRuggedWarning] = useState(tokenInfo?.risk.rugged === true)

  const [favoriteAssets] = useFavoriteAssets()
  const { subscribe, unsubscribe } = useWebsocketClient()

  const isDesktop = useIsDesktop()

  // Ensure token address is always in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    if (!urlParams.get("token")) {
      const fallbackToken = localStorage.getItem("spot-token-address") ?? DEFAULT_TOKEN_ADDRESS
      void setTokenAddress(fallbackToken)
    }

    const spotTokenAddress = localStorage.getItem("spot-token-address")

    if (tokenAddress && spotTokenAddress !== tokenAddress) {
      localStorage.setItem("spot-token-address", tokenAddress)
    }
  }, [tokenAddress, setTokenAddress])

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

  useEffect(() => {
    setShowTradesPanel(isDesktop)
  }, [isDesktop])

  return (
    <div className="flex size-full flex-col">
      {favoriteAssets.length > 0 && <WatchlistBar />}

      <div className="flex size-full flex-col lg:gap-1 lg:overflow-y-auto lg:p-1">
        <SpotTradeHeader />

        <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row lg:gap-1">
          {isDesktop ? (
            <>
              <section id="left" className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-col gap-1">
                  {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}
                  <ResizableDiv
                    initialHeight={550}
                    minHeight={200}
                    maxHeight={890}
                    persistKey="trade-spot"
                  >
                    <Card
                      className="relative flex h-full"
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

                      <div className="relative flex-1 overflow-visible">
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
                      </div>

                      <div
                        className={cn(
                          "overflow-hidden transition-all duration-300 ease-in-out",
                          showTradesPanel
                            ? "w-[310px] border-l opacity-100"
                            : "pointer-events-none w-0 opacity-0"
                        )}
                      >
                        <TradesPanel />
                      </div>
                    </Card>
                  </ResizableDiv>
                </div>
                <div className="h-[400px]">
                  <Tables showTradesPanel={showTradesPanel} />
                </div>
              </section>

              <section id="right" className="hidden min-h-0 w-[364px] flex-col gap-1 lg:flex">
                <UserStats tokenAddress={tokenAddress} />
                <BuySellWidget />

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
                          "stroke-foreground-tertiary hover:stroke-foreground size-6 transition-transform",
                          { "rotate-180": showVolumeInsights }
                        )}
                      />
                    </Button>
                  </div>

                  {showVolumeInsights && <VolumeInsights tokenAddress={tokenAddress} />}
                </Card>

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
                          "stroke-foreground-tertiary hover:stroke-foreground size-6 transition-transform",
                          { "rotate-180": showTokenInfo }
                        )}
                      />
                    </Button>
                  </div>

                  {showTokenInfo && <TokenInformation tokenAddress={tokenAddress} />}
                </Card>
              </section>
            </>
          ) : mobileView === "trade" ? (
            <>
              <div className="flex h-full min-h-0 flex-1 flex-col">
                {tokenInfo ? <SpotTradingViewChart tokenInfo={tokenInfo} /> : <Loading />}
              </div>

              <BuySellWidget />
            </>
          ) : mobileView === "transactions" ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <TradesPanel />
            </div>
          ) : (
            <div className="flex h-full min-h-0 flex-1 flex-col">
              {tokenInfo ? <Tables showTradesPanel /> : <Loading />}
            </div>
          )}
          <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
            <button
              className={cn(
                "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                mobileView === "trade" && "text-primary"
              )}
              onClick={() => setMobileView("trade")}
            >
              <BarChartBig className="size-4" />
              Trade
            </button>

            <button
              className={cn(
                "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                mobileView === "transactions" && "text-primary"
              )}
              onClick={() => setMobileView("transactions")}
            >
              <List className="size-4" />
              Transactions
            </button>

            <button
              className={cn(
                "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                mobileView === "tables" && "text-primary"
              )}
              onClick={() => setMobileView("tables")}
            >
              <Table className="size-4" />
              Tables
            </button>
          </div>
        </div>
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
