"use client"

import { useEffect, useState } from "react"
import {
  AlignHorizontalDistributeCenter,
  ArrowLeft,
  ArrowRightLeft,
  ChevronDown,
  Skull,
  Table,
} from "lucide-react"
import { parseAsString, parseAsStringEnum, useQueryState } from "nuqs"

import { useCurrencyFormatter } from "@shotgun/hooks"

import BuySellFormMobile from "./_components/BuySellMobileForm"
import BuySellWidget from "./_components/BuySellWidget"
import SpotTradeHeader from "./_components/SpotTradeHeader"
import Tables from "./_components/Tables"
import TokenInformation from "./_components/TokenInformation"
import TradesPanel from "./_components/TradesPanel"
import UserStats from "./_components/UserStats"
import VolumeInsights from "./_components/VolumeInsights"
import { Card } from "~/components/Card"
import ResizableDiv from "~/components/ResizeableDiv"
import { Button } from "~/components/ui"
import BottomNavigation from "~/components/ui/BottomNavigation"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import useSettingsStore from "@shotgun/zustand/useSettingsStore"

import Loading from "~/app/loading"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TVChart from "./TVChart"
import useSpotTradingStore from "./useSpotTradingStore"
import { DEFAULT_TOKEN_ADDRESS } from "./utils"
import useWebsocketClient, { WebSocketClientProvider } from "./WebsocketClient"

function SpotTradingPageInner() {
  const [tokenAddress, setTokenAddress] = useQueryState(
    "token",
    parseAsString.withDefault(localStorage.getItem("spot-token-address") ?? DEFAULT_TOKEN_ADDRESS)
  )

  const [showVolumeInsights, setShowVolumeInsights] = useState(true)
  const [showTokenInfo, setShowTokenInfo] = useState(true)

  const [mobileView, setMobileView] = useQueryState(
    "mobileView",
    parseAsStringEnum(["Trades", "Transactions", "Tables"]).withDefault("Trades")
  )

  const { formatCurrency } = useCurrencyFormatter()

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)

  const realTimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const { initializeStore, resetStore } = useSpotTradingStore((s) => s.actions)

  const [showRuggedWarning, setShowRuggedWarning] = useState(false)
  const showTradesPanel = useSettingsStore((s) => s.tradesPanel)
  const { setShowTradesPanel } = useSettingsStore((s) => s.actions)
  const isInitialized = useSpotTradingStore((s) => s.isInitialized)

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
    if (!isInitialized) return

    subscribe(`token:${tokenAddress}`)

    return () => {
      unsubscribe(`token:${tokenAddress}`)
    }
  }, [subscribe, tokenAddress, unsubscribe, isInitialized])

  // next head doesn't work with app router
  // this seems to be the best way to set the title dynamically
  useEffect(() => {
    if (realTimeTokenInfo) {
      document.title = `${formatCurrency(Number(realTimeTokenInfo.pool.market_cap), { abbreviate: true, precision: 2 })} | ${realTimeTokenInfo.metadata.symbol} | Shotgun.fun`
    } else {
      document.title = `Shotgun.fun`
    }
  }, [realTimeTokenInfo])

  useEffect(() => {
    if (!realTimeTokenInfo) return
    setShowRuggedWarning(realTimeTokenInfo.risk.rugged === true)
  }, [realTimeTokenInfo])

  if (isDesktop) {
    return (
      <div className="grid min-w-0 flex-1 flex-grow grid-cols-[1fr_364px] gap-1 overflow-y-auto p-1">
        <div className="flex h-full min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-col gap-1">
            <SpotTradeHeader />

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
              >
                {realTimeTokenInfo?.risk.rugged === true && (
                  <div
                    className={cn(
                      "bg-background/10 absolute inset-0 z-50 flex flex-col items-center justify-center gap-2 backdrop-blur-[2px]",
                      { "-z-10 opacity-0": !showRuggedWarning }
                    )}
                  >
                    <div className="bg-primary-yellow grid size-7 place-content-center items-center gap-3 rounded">
                      <Skull className="stroke-background size-4" />
                    </div>
                    <div className="text-primary-yellow text-center font-medium">
                      <p>This token has been rugged.</p>
                      <p>Proceed with caution!</p>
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

                  {tokenInfo ? <TVChart tokenInfo={tokenInfo} /> : <Loading />}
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

          <div className="h-[700px]">
            <Tables />
          </div>
        </div>

        <div className="hidden min-w-0 flex-col gap-1 lg:flex">
          <UserStats />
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

            {showVolumeInsights && <VolumeInsights />}
          </Card>

          <Card className="!p-0">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="">Token Information</p>
              <Button variant="ghost" size="icon" onClick={() => setShowTokenInfo(!showTokenInfo)}>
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
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <SpotTradeHeader />

      <div className="flex h-full min-h-0 flex-1 flex-col">
        {mobileView === "Trades" ? (
          tokenInfo ? (
            <TVChart tokenInfo={tokenInfo} />
          ) : (
            <Loading />
          )
        ) : mobileView === "Transactions" ? (
          <TradesPanel />
        ) : (
          <Tables />
        )}
      </div>

      <div className="border-t">
        <UserStats instant />
      </div>

      {mobileView === "Trades" && <BuySellFormMobile />}

      <BottomNavigation
        items={[
          {
            label: "Trades",
            Icon: AlignHorizontalDistributeCenter,
            onClick: () => void setMobileView("Trades"),
          },
          {
            label: "Transactions",
            Icon: ArrowRightLeft,
            onClick: () => void setMobileView("Transactions"),
          },
          {
            label: "Tables",
            Icon: Table,
            onClick: () => void setMobileView("Tables"),
          },
        ]}
        activeItem={mobileView}
      />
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
