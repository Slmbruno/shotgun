// TODO: reenable and fix those at the end
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client"

import React, { useEffect, useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { useMutation, useQuery } from "@tanstack/react-query"
import { formatDate } from "date-fns"
import {
  ArrowUpRight,
  BarChartBig,
  ChevronDown,
  CoinsIcon,
  InfoIcon,
  Loader,
  StarIcon,
} from "lucide-react"
import { useQueryState } from "nuqs"
import { toast } from "sonner"
import useLocalStorageState from "use-local-storage-state"

import {
  useCurrencyFormatter,
  // useMarketTokens
} from "@shotgun/hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useExchangeClient, useHyperliquidAddressWithFallback } from "~/app/trade/perps/_hooks"

import AssetsPopoverContent from "../_components/AssetPopover"
import FundingHistoryTable from "./_components/FundingHistoryTable"
import OpenOrdersTable from "./_components/OpenOrdersTable"
import TradeHistoryTable from "./_components/TradeHistoryTable"
import PositionsTable from "~/app/trade/perps/_components/PositionsTable"
import { Card } from "~/components/Card"
import LoginDialog from "~/components/LoginDialog"
import ResizableDiv from "~/components/ResizeableDiv"
import TVChartContainer from "~/components/TVChartContainer"
import { Badge } from "~/components/ui/Badge"
import Button from "~/components/ui/Button"
import Checkbox from "~/components/ui/Checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import Input from "~/components/ui/Input"
import { Label } from "~/components/ui/Label"
import { Popover, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import Slider from "~/components/ui/Slider"
import TabSwitch from "~/components/ui/TabSwitch"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"
import UnderlineTab from "~/components/ui/UnderlineTab"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import {
  formatHyperliquidPrice,
  formatHyperliquidSize,
  getAssetLogoHyperliquid,
  infoClient,
  subscriptionClient,
} from "~/app/trade/perps/utils"
import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { useHyperliquidStore } from "./hyperliquid-store"

const IS_DEBUG = false

// we extracted this to a hook just to be able to get the type
// maybe its better to explicity define the type
const useComputePositions = (webData2?: hl.WsWebData2 | null) => {
  return useMemo(() => {
    const coinOrderMap: Record<string, hl.FrontendOrder[]> = {}

    webData2?.openOrders
      .filter((order) => order.isPositionTpsl)
      .forEach((order) => {
        coinOrderMap[order.coin] = [...(coinOrderMap[order.coin] ?? []), order]
      })

    return (
      webData2?.clearinghouseState.assetPositions.map((entry) => {
        const tpSlOrders = coinOrderMap[entry.position.coin] ?? []

        // TODO: there is some room for improvement here
        // we could probably have a map of asset name and metadata for easier access
        // for now this is "fine"
        const assetIndex = webData2.meta.universe.findIndex((a) => a.name === entry.position.coin)
        const assetCtx = webData2.assetCtxs[assetIndex]

        return {
          ...entry,
          markPrice: assetCtx?.markPx ?? "0",
          // match either 'Take Profit Market' or 'Take Profit Limit'
          takeProfit: tpSlOrders.find((order) => order.orderType.includes("Take Profit")) ?? null,
          // match either 'Stop Market' or 'Stop Limit'
          stopLoss: tpSlOrders.find((order) => order.orderType.includes("Stop")) ?? null,
        }
      }) ?? []
    )
  }, [webData2])
}

export type ComputedPosition = ReturnType<typeof useComputePositions>[number]

const tableTabs = [
  {
    key: "openPositions",
    label: "Your Open Positions",
  },
  {
    key: "limitOrders",
    label: "Limit Orders",
  },
  {
    key: "tradeHistory",
    label: "Trade History",
  },
  {
    key: "fundingHistory",
    label: "Funding History",
  },
  // TODO: add more tabs and relevant data
  // {
  //   key: "topOpenPositions",
  //   label: "Top Open Positions",
  // },
] as const
type TableTab = (typeof tableTabs)[number]["key"]

// TODO: wrapped this in memo just to avoid transitions with underline tab
// this could be avoided by better composition but not mandatory for now
const AccountTable = React.memo(() => {
  const [activeTableTab, setActiveTableTab] = useState<TableTab>(tableTabs[0].key)

  const [userFills, setUserFills] = useState<hl.WsUserFills>()
  const [userFundings, setUserFundings] = useState<hl.WsUserFundings>()

  const accountQuery = useGetUserAccountQuery(apiBaseUrl)
  const userAddress = useHyperliquidAddressWithFallback()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  useEffect(() => {
    const sub = subscriptionClient.userFills({ user: userAddress }, (data) => {
      setUserFills(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [userAddress])

  useEffect(() => {
    const sub = subscriptionClient.userFundings({ user: userAddress }, (data) => {
      setUserFundings(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [userAddress])

  const computedPositions = useComputePositions(webData2)

  if (!accountQuery.data) {
    return (
      <div className="mt-6 flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Please connect your wallet to start trading</p>
          <LoginDialog />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex justify-between px-4 py-[10px]">
        <UnderlineTab
          role="ordersFilter"
          activeTab={activeTableTab}
          onChange={setActiveTableTab}
          tabs={tableTabs.map((tab) => {
            let label = tab.label

            if (tab.key === "openPositions" && webData2?.clearinghouseState) {
              label += ` (${webData2.clearinghouseState.assetPositions.length})`
            }

            if (tab.key === "limitOrders" && webData2?.clearinghouseState) {
              label += ` (${webData2.openOrders.length})`
            }

            return { value: tab.key, label }
          })}
        />
      </div>
      {activeTableTab === "openPositions" && (
        <div className="flex-1 overflow-auto">
          <PositionsTable data={computedPositions} />
        </div>
      )}
      {activeTableTab === "limitOrders" && (
        <div className="flex-1 overflow-auto">
          <OpenOrdersTable data={webData2?.openOrders} />
        </div>
      )}
      {activeTableTab === "tradeHistory" && (
        <div className="flex-1 overflow-auto">
          <TradeHistoryTable data={userFills} />
        </div>
      )}
      {activeTableTab === "fundingHistory" && (
        <div className="flex-1 overflow-auto">
          <FundingHistoryTable data={userFundings?.fundings} />
        </div>
      )}
    </div>
  )
})

type TakeProfitStopLossState = {
  mode: "numerical" | "percentage"
  value: string
}

const filterTabs = ["Market", "Limit"] as const
type FilterTab = (typeof filterTabs)[number]

const ActionsContainer = ({
  assetName,
  maxLeverage,
  szDecimals,
  assetId,
}: {
  assetName: string
  maxLeverage: number
  szDecimals: number
  assetId: number
}) => {
  const [intent, setIntent] = useState<"long" | "short">("long")
  // this is currently not being used, we might want to toggle between base and usd similar to hyperliquid app
  const [orderDisplayAsset, _setOrderDisplayAsset] = useState<"base" | "usd">("usd")

  const [amount, setAmount] = useState("")
  const [price, setPrice] = useState("")

  const [filterTab, setFilterTab] = useState<FilterTab>(filterTabs[0])
  const [localLeverage, setLocalLeverage] = useState(0)

  // https://hyperliquid.gitbook.io/hyperliquid-docs/trading/order-types#order-options
  const [reduceOnly, setReduceOnly] = useState(false)
  const [tpSlEnabled, setTpSlEnabled] = useState(false)

  const [takeProfitState, setTakeProfitState] = useState<TakeProfitStopLossState>({
    mode: "numerical",
    value: "",
  })

  const [stopLossState, setStopLossState] = useState<TakeProfitStopLossState>({
    mode: "numerical",
    value: "",
  })

  const [isLeverageDialogOpen, setIsLeverageDialogOpen] = useState(false)

  const allMids = useHyperliquidStore((state) => state.allMids)
  const midPrice = allMids?.[assetName] ?? "0"

  const activeAssetData = useHyperliquidStore((state) => state.activeAssetData)
  const setActiveAssetData = useHyperliquidStore((state) => state.actions.setActiveAssetData)

  const userAddress = useHyperliquidAddressWithFallback()
  const exchangeClientQuery = useExchangeClient()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const updateLeverageMutation = useMutation({
    mutationFn: async (args: hl.UpdateLeverageParameters) => {
      if (!exchangeClientQuery.data) {
        return
      }

      await exchangeClientQuery.data.updateLeverage(args)
    },
    onSuccess: () => {
      toast.success("Leverage updated")
      setIsLeverageDialogOpen(false)
    },
    onError: () => {
      toast.error("There was an error adjusting leverage")
    },
  })

  useEffect(() => {
    const sub = subscriptionClient.activeAssetData(
      { coin: assetName, user: userAddress },
      (data) => {
        setActiveAssetData(data)
      }
    )

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [assetName, userAddress, setActiveAssetData])

  const { formatCurrency } = useCurrencyFormatter()

  const leverage = activeAssetData?.leverage.value ?? 1

  const availableToTrade =
    intent === "long"
      ? Number(activeAssetData?.availableToTrade[0] ?? 0)
      : Number(activeAssetData?.availableToTrade[1] ?? 0)

  const availableToTradeLeverageAdjusted = availableToTrade * leverage

  const derivedPrice = filterTab === "Limit" ? price : midPrice

  // if the asset is base (BTC, ETH, etc) then we want to display the size in base
  // otherwise fallback to 2 which is the expected for USDC
  const maxSizeInputDecimals = orderDisplayAsset === "base" ? szDecimals : 2

  const { tpPrice, tpPercentage } = useMemo(() => {
    if (takeProfitState.value === "") {
      return {
        tpPrice: "",
        tpPercentage: "",
      }
    }

    return {
      tpPrice:
        takeProfitState.mode === "numerical"
          ? takeProfitState.value
          : formatHyperliquidPrice(
              intent === "long"
                ? Number(derivedPrice) * (1 + Number(takeProfitState.value) / leverage / 100)
                : Number(derivedPrice) * (1 - Number(takeProfitState.value) / leverage / 100),
              szDecimals
            ),
      tpPercentage:
        takeProfitState.mode === "percentage"
          ? takeProfitState.value
          : // TODO: calculate percentage based on price
            "",
    }
  }, [takeProfitState, intent, leverage, derivedPrice, szDecimals])

  const { slPrice, slPercentage } = useMemo(() => {
    if (stopLossState.value === "") {
      return {
        slPrice: "",
        slPercentage: "",
      }
    }

    return {
      slPrice:
        stopLossState.mode === "numerical"
          ? stopLossState.value
          : formatHyperliquidPrice(
              intent === "long"
                ? Number(derivedPrice) * (1 - Number(stopLossState.value) / leverage / 100)
                : Number(derivedPrice) * (1 + Number(stopLossState.value) / leverage / 100),
              szDecimals
            ),
      slPercentage:
        stopLossState.mode === "percentage"
          ? stopLossState.value
          : // TODO: calculate percentage based on price
            "",
    }
  }, [stopLossState, intent, leverage, derivedPrice, szDecimals])

  const currentPosition = webData2?.clearinghouseState.assetPositions.find(
    (entry) => entry.position.coin === assetName
  )?.position.szi

  // this might need to be updated to do additional validation checks like balances etc
  const isFormValid =
    filterTab === "Market" ? Number(amount) > 0 : Number(amount) > 0 && Number(price) > 0

  const notEnoughMargin = Number(amount) > availableToTradeLeverageAdjusted

  return (
    <div>
      <div className="flex justify-center gap-1 px-2 py-3">
        <TabSwitch
          role="long-short-tab-primary"
          activeTab={intent}
          variant="buy-sell"
          onChange={setIntent}
          className="bg-card w-full border-none"
          tabs={[
            { label: "Long", value: "long" },
            { label: "Short", value: "short" },
          ]}
        />
      </div>

      {IS_DEBUG && <pre>{JSON.stringify(activeAssetData, null, 2)}</pre>}

      <div className="flex items-center justify-between px-2">
        <UnderlineTab
          role="orderType"
          activeTab={filterTab}
          onChange={setFilterTab}
          tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
        />
        <Dialog open={isLeverageDialogOpen} onOpenChange={setIsLeverageDialogOpen}>
          <Button
            variant="ghost"
            className="text-xs"
            onClick={() => {
              setIsLeverageDialogOpen(true)
              setLocalLeverage(leverage)
            }}
          >
            Leverage <span className="font-semibold">{leverage}x</span>
            <ChevronDown className="h-3 w-3" />
          </Button>

          <DialogContent closeButton={false}>
            <DialogHeader>
              <DialogTitle>Adjust Leverage</DialogTitle>
            </DialogHeader>
            <div className="mt-5 w-full p-2">
              {leverage && (
                <div className="flex gap-x-2">
                  <Slider
                    defaultValue={[leverage]}
                    onValueChange={(v) => setLocalLeverage(v[0]!)}
                    max={maxLeverage}
                    min={1}
                    step={1}
                  />
                  <Badge variant="outline">{localLeverage}x</Badge>
                </div>
              )}

              <div className="mt-1 flex justify-between">
                <p className="text-muted-foreground text-xs">1x</p>
                <p className="text-primary text-xs">{maxLeverage}x</p>
              </div>

              <Button
                className="mt-5 w-full"
                disabled={updateLeverageMutation.isPending}
                onClick={() => {
                  updateLeverageMutation.mutate({
                    asset: assetId,
                    // TODO: is cross should be optional depending on user selection
                    isCross: activeAssetData?.leverage.type === "cross",
                    leverage: localLeverage,
                  })
                }}
              >
                Submit {updateLeverageMutation.isPending && <Loader size={16} />}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-2 px-4 py-3">
        {filterTab === "Limit" && (
          <div className="flex gap-2">
            <Input
              className="flex-1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (USD)"
            />
            <Button
              variant="outline"
              onClick={() => {
                setPrice(midPrice)
              }}
            >
              Mid
            </Button>
          </div>
        )}
        <Input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          suffix="USD"
          placeholder="Size"
        />

        <div className="mt-4 mb-8 w-full">
          <Slider
            max={availableToTradeLeverageAdjusted}
            step={availableToTradeLeverageAdjusted / 50}
            onValueChange={(v) => {
              if (v[0] === undefined) return

              setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
            }}
            value={[Number(amount)]}
          />

          {/* TODO: this could be dynamic later on */}
          <div className="relative mt-3">
            <button
              className={cn(
                "text-muted-foreground absolute left-0 text-xs transition-all",
                Number(amount) > 0 && "text-foreground"
              )}
              onClick={() => setAmount(String(0))}
            >
              0%
            </button>
            <button
              className={cn(
                "text-muted-foreground absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                Number(amount) >= 0.25 * availableToTradeLeverageAdjusted && "text-foreground"
              )}
              onClick={() =>
                setAmount((0.25 * availableToTradeLeverageAdjusted).toFixed(maxSizeInputDecimals))
              }
            >
              25%
            </button>
            <button
              className={cn(
                "text-muted-foreground absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                Number(amount) >= 0.5 * availableToTradeLeverageAdjusted && "text-foreground"
              )}
              onClick={() =>
                setAmount((0.5 * availableToTradeLeverageAdjusted).toFixed(maxSizeInputDecimals))
              }
            >
              50%
            </button>
            <button
              className={cn(
                "text-muted-foreground absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                Number(amount) >= 0.75 * availableToTradeLeverageAdjusted && "text-foreground"
              )}
              onClick={() =>
                setAmount((0.75 * availableToTradeLeverageAdjusted).toFixed(maxSizeInputDecimals))
              }
            >
              75%
            </button>
            <button
              className={cn(
                "text-muted-foreground absolute right-0 text-xs transition-all",
                Number(amount) === availableToTradeLeverageAdjusted && "text-foreground"
              )}
              onClick={() =>
                setAmount(availableToTradeLeverageAdjusted.toFixed(maxSizeInputDecimals))
              }
            >
              100%
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Checkbox
            id="reduceOnly"
            checked={reduceOnly}
            onCheckedChange={(v) => setReduceOnly(Boolean(v))}
          />

          <Label htmlFor="reduceOnly" className="flex items-center">
            Reduce Only{" "}
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon className="ml-2 h-3 w-3" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[300px]">
                This order will not open a new position no matter how large the order size is. It
                will compare to the existing position at the time of execution
              </TooltipContent>
            </Tooltip>
          </Label>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Checkbox
              id="tpSl"
              checked={tpSlEnabled}
              onCheckedChange={(v) => setTpSlEnabled(Boolean(v))}
            />

            <Label htmlFor="tpSl" className="flex items-center">
              Take Profit / Stop Loss
            </Label>
          </div>
          {tpSlEnabled && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  placeholder="TP Price"
                  suffix="$"
                  value={tpPrice}
                  onChange={(v) => {
                    setTakeProfitState({
                      mode: "numerical",
                      value: v.target.value,
                    })
                  }}
                />
                <Input
                  type="number"
                  placeholder="Gain"
                  suffix="%"
                  value={tpPercentage}
                  onChange={(v) => {
                    setTakeProfitState({
                      mode: "percentage",
                      value: v.target.value,
                    })
                  }}
                />
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  placeholder="SL Price"
                  suffix="$"
                  value={slPrice}
                  onChange={(v) => {
                    setStopLossState({
                      mode: "numerical",
                      value: v.target.value,
                    })
                  }}
                />
                <Input
                  type="number"
                  placeholder="Loss"
                  suffix="%"
                  value={slPercentage}
                  onChange={(v) => {
                    setStopLossState({
                      mode: "percentage",
                      value: v.target.value,
                    })
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 px-4 py-3">
        <Button
          className="w-full"
          variant={intent === "long" ? "default" : "destructive"}
          disabled={!isFormValid || notEnoughMargin}
          onClick={async () => {
            if (!exchangeClientQuery.data) {
              return
            }

            const size =
              orderDisplayAsset === "base"
                ? Number(amount)
                : // if size is usd we need to convert it to base
                  Number(amount) / Number(derivedPrice)

            const isLong = intent === "long"
            const formattedSize = formatHyperliquidSize(size, szDecimals)

            try {
              await exchangeClientQuery.data.order({
                grouping: "na",
                orders: [
                  {
                    a: assetId,
                    b: isLong,
                    p: isLong
                      ? formatHyperliquidPrice(Number(derivedPrice) * 1.1, szDecimals)
                      : formatHyperliquidPrice(Number(derivedPrice) * 0.9, szDecimals),
                    r: reduceOnly,
                    s: formattedSize,
                    t: {
                      limit: {
                        tif: filterTab === "Market" ? "FrontendMarket" : "Gtc",
                      },
                    } as const,
                  },
                  tpSlEnabled && tpPrice
                    ? {
                        a: assetId,
                        // take profit and stop loss are the opposite of initial position
                        b: !isLong,
                        p: isLong
                          ? formatHyperliquidPrice(Number(tpPrice) * 0.9, szDecimals)
                          : formatHyperliquidPrice(Number(tpPrice) * 1.1, szDecimals),
                        r: true,
                        s: formattedSize,
                        t: {
                          trigger: { isMarket: true, tpsl: "tp", triggerPx: tpPrice },
                        } as const,
                      }
                    : null,
                  tpSlEnabled && slPrice
                    ? {
                        a: assetId,
                        b: !isLong,
                        p: isLong
                          ? formatHyperliquidPrice(Number(slPrice) * 0.9, szDecimals)
                          : formatHyperliquidPrice(Number(slPrice) * 1.1, szDecimals),
                        r: true,
                        s: formattedSize,
                        t: {
                          trigger: { isMarket: true, tpsl: "sl", triggerPx: slPrice },
                        } as const,
                      }
                    : null,
                ].filter((entry) => entry !== null),
              })

              toast.success("Order placed")
            } catch (e) {
              if (e instanceof Error) {
                toast.error(e.message)
              } else {
                toast.error("There was an error placing the order")
              }
            }
          }}
        >
          {notEnoughMargin
            ? "Not Enough Margin"
            : `${intent === "long" ? "Long" : "Short"} ${assetName} ${leverage}x`}
        </Button>
      </div>
      <div className="bg-background-surface flex flex-col gap-2 p-3">
        <div className="flex justify-between">
          <p className="text-muted-foreground">Available to Trade</p>
          <p>{formatCurrency(availableToTrade)}</p>
        </div>
        <div className="flex justify-between">
          <p className="text-muted-foreground">Current Position</p>
          <p
            className={cn({
              "text-destructive": Number(currentPosition) < 0,
              "text-primary": Number(currentPosition) > 0,
            })}
          >
            {currentPosition ?? 0} {assetName}
          </p>
        </div>
        <div className="flex justify-between">
          <p className="text-muted-foreground">Perps Account Value</p>
          <p>{formatCurrency(webData2?.clearinghouseState.marginSummary.accountValue)}</p>
        </div>
      </div>
    </div>
  )
}

const orderbookTabs = [
  {
    key: "orderbook",
    label: "Order Book",
  },
  {
    key: "trades",
    label: "Trades",
  },
] as const

const PRICE_TICK_CONFIGS = [
  {
    nSigFigs: 5 as const,
  },
  {
    nSigFigs: 5 as const,
    mantissa: 2 as const,
  },
  {
    nSigFigs: 5 as const,
    mantissa: 5 as const,
  },
  {
    nSigFigs: 4 as const,
  },
  {
    nSigFigs: 3 as const,
  },
  {
    nSigFigs: 2 as const,
  },
]

// more than 20 is useless as hyperliquid will only return the top 20 bids and asks
const MAX_ORDERBOOK_ENTRIES = 15

const OrderbookListing = ({ coin }: { coin: string }) => {
  const [activeTab, setActiveTab] = useState<(typeof orderbookTabs)[number]["key"]>(
    orderbookTabs[0].key
  )
  const [coinTrades, setCoinTrades] = useState<hl.WsTrade[]>([])
  const [l2BookData, setL2BookData] = useState<hl.Book>()

  const [displayAsset, setDisplayAsset] = useState<"base" | "usd">("base")
  const [selectedTickOption, setSelectedTickOption] = useLocalStorageState<Record<string, string>>(
    "tick-options",
    {
      defaultValue: {},
    }
  )

  const allMids = useHyperliquidStore((state) => state.allMids)
  const midPrice = allMids?.[coin] ?? "0"

  // order of magnitude was separated from the whole formula to avoid re-running the effect whenever the midPrice changes
  // isOneOffCase is a boolean to determine if we need to unshift an additional value at the beginning of the tick options
  const [priceOrderOfMagnitude, isOneOffCase] = useMemo(() => {
    return [Math.floor(Math.log10(Number(midPrice))), Number(midPrice) > 100_000]
  }, [midPrice])

  const priceTicks = useMemo(() => {
    const localTicks: { nSigFigs?: 2 | 3 | 4 | 5 | null; mantissa?: 2 | 5; label: number }[] =
      PRICE_TICK_CONFIGS.map((entry) => {
        const exponent = priceOrderOfMagnitude - entry.nSigFigs + 1

        return {
          nSigFigs: entry.nSigFigs,
          mantissa: entry.mantissa,
          label: (entry.mantissa ?? 1) * 10 ** exponent,
        }
      })

    if (isOneOffCase) {
      localTicks.unshift({
        nSigFigs: null,
        label: 1,
      })
    }

    return localTicks
  }, [priceOrderOfMagnitude, isOneOffCase])

  const tickOptionsParams =
    priceTicks.find((entry) => entry.label === Number(selectedTickOption[coin])) ?? priceTicks[0]

  useEffect(() => {
    const sub = subscriptionClient.trades({ coin }, (data) => {
      setCoinTrades((current) => [...data, ...current])
    })

    return () => {
      setCoinTrades([])
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [coin])

  useEffect(() => {
    const sub = subscriptionClient.l2Book(
      {
        coin,
        nSigFigs: tickOptionsParams?.nSigFigs,
        mantissa: tickOptionsParams?.mantissa,
      },
      (data) => {
        setL2BookData(data)
      }
    )

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [coin, tickOptionsParams])

  const { bids, asks } = useMemo(() => {
    if (!l2BookData) {
      return {
        bids: [],
        asks: [],
      }
    }

    const bidsFiltered = l2BookData.levels[0].filter((_, index) => index < MAX_ORDERBOOK_ENTRIES)
    const asksFiltered = l2BookData.levels[1].filter((_, index) => index < MAX_ORDERBOOK_ENTRIES)

    let bidsSizeAcc = 0
    let bidsNumberAcc = 0

    const bidsResult = bidsFiltered.map((entry) => ({
      ...entry,
      total: (bidsSizeAcc += Number(entry.sz)),
      nAcc: (bidsNumberAcc += entry.n),
    }))

    let asksSizeAcc = 0
    let asksNumberAcc = 0

    const asksResult: ((typeof l2BookData.levels)[number][number] & {
      total: number
      nAcc: number
    })[] = []

    asksFiltered.forEach((entry) => {
      asksResult.unshift({
        ...entry,
        total: (asksSizeAcc += Number(entry.sz)),
        nAcc: (asksNumberAcc += entry.n),
      })
    })

    return {
      bids: bidsResult,
      asks: asksResult,
    }
  }, [l2BookData])

  // this returns the max number of orders on bid side, and max on ask side
  const { totalBidOrdersNumber, totalAskOrdersNumber } = useMemo(() => {
    return {
      totalBidOrdersNumber: bids.reduce((acc, entry) => acc + entry.n, 0) ?? 0,
      totalAskOrdersNumber: asks.reduce((acc, entry) => acc + entry.n, 0) ?? 0,
    }
  }, [bids, asks])

  // highest number between total bids and asks
  // used for bar size calculation
  const highestOrderCount = Math.max(totalBidOrdersNumber, totalAskOrdersNumber)
  const lowestAsk = Number(asks.at(-1)?.px)
  const highestBid = Number(bids.at(0)?.px)

  const spread = lowestAsk - highestBid
  const spreadPercentage = (lowestAsk / highestBid - 1) * 100

  return (
    <div className="flex h-full flex-col py-1">
      <UnderlineTab
        className="pb-2"
        role="orderbook-trades"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={orderbookTabs.map((tab) => ({ value: tab.key, label: tab.label }))}
      />
      {activeTab === "orderbook" && (
        <div className="flex flex-col overflow-hidden">
          <div className="flex justify-between px-2 py-1">
            <div className="text-xs">
              <Select
                defaultValue={String(priceTicks[0]?.label)}
                onValueChange={(val) => {
                  setSelectedTickOption({
                    ...selectedTickOption,
                    [coin]: val,
                  })
                }}
              >
                <SelectTrigger size="sm" className="border-none">
                  <SelectValue>{tickOptionsParams?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent align="start">
                  {priceTicks.map((entry, index) => (
                    <SelectItem key={index} value={String(entry.label)}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-xs">
              <Select
                defaultValue={displayAsset}
                onValueChange={(val) => {
                  setDisplayAsset(val as "base" | "usd")
                }}
              >
                <SelectTrigger size="sm" className="border-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {["base", "usd"].map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry === "base" ? coin : "USD"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="border-border grid grid-cols-3 gap-2 border-t p-2 text-xs">
            <div className="text-muted-foreground">Price</div>
            <div className="text-muted-foreground text-right">
              Size ({displayAsset === "base" ? coin : "USD"})
            </div>
            <div className="text-muted-foreground text-right">
              Total ({displayAsset === "base" ? coin : "USD"})
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {asks.map((entry, index) => (
              <div
                key={index}
                className="transparent relative z-10 grid flex-1 grid-cols-3 gap-2 px-3 py-1 font-mono text-xs"
              >
                <div
                  className="absolute -z-10 h-full bg-red-500 opacity-15"
                  style={{
                    width: `${(entry.nAcc / highestOrderCount) * 100}%`,
                  }}
                />
                <div className="text-destructive truncate">{entry.px}</div>
                <div className="truncate text-right">
                  {displayAsset === "base"
                    ? entry.sz
                    : (Number(entry.sz) * Number(midPrice)).toFixed(2)}
                </div>
                <div className="truncate text-right">
                  {displayAsset === "base"
                    ? new Intl.NumberFormat().format(entry.total)
                    : (entry.total * Number(midPrice)).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
          {spread > 0 && (
            <div className="border-border grid grid-cols-3 justify-center gap-4 border-t border-b px-3 py-2 text-center text-xs">
              <div className="text-right">Spread</div>
              <div>
                {new Intl.NumberFormat("en-US", {
                  minimumFractionDigits: 1,
                }).format(spread)}
              </div>
              <div className="text-left">
                {new Intl.NumberFormat("en-US", {
                  maximumFractionDigits: 3,
                }).format(spreadPercentage)}
                %
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto py-1">
            {bids.map((entry, index) => (
              <div
                key={index}
                className="transparent relative z-10 grid flex-1 grid-cols-3 gap-2 px-3 py-1 font-mono text-xs"
              >
                <div
                  className="absolute -z-10 h-full bg-green-500 opacity-15"
                  style={{
                    width: `${(entry.nAcc / highestOrderCount) * 100}%`,
                  }}
                />
                <div className="text-primary truncate">{entry.px}</div>
                <div className="truncate text-right">
                  {displayAsset === "base"
                    ? entry.sz
                    : (Number(entry.sz) * Number(midPrice)).toFixed(2)}
                </div>
                <div className="truncate text-right">
                  {displayAsset === "base"
                    ? new Intl.NumberFormat().format(entry.total)
                    : (entry.total * Number(midPrice)).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "trades" && (
        <div>
          <table className="w-full">
            <thead>
              <tr className="border-b-border border-b">
                <th className="text-muted-foreground p-2 text-left text-xs font-normal">Price</th>
                <th className="text-muted-foreground p-2 text-left text-xs font-normal">
                  Size ({coin})
                </th>
                <th className="text-muted-foreground p-2 text-right text-xs font-normal">Time</th>
              </tr>
            </thead>
            <tbody>
              {coinTrades
                // filtering for 30 trades to avoid performance issues due to rendering long lists
                // if we need to display more in the future with scroll we need virtualization
                ?.filter((_, index) => index < 30)
                .map((entry) => {
                  return (
                    <tr key={entry.tid} className="font-mono text-xs">
                      <td
                        className={cn("px-2", {
                          "text-destructive": entry.side === "A",
                          "text-primary": entry.side === "B",
                        })}
                      >
                        {entry.px}
                      </td>
                      <td className="px-2">{entry.sz}</td>
                      <td className="px-2 text-right">{formatDate(entry.time, "k:mm:ss")}</td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export const useHyperliquidMetaQuery = () => {
  return useQuery({
    queryKey: ["hyperliquidMeta"],
    queryFn: async () => {
      const response = await infoClient.metaAndAssetCtxs()

      return response[0].universe
        .map((entry, index) => {
          const assetContext = response[1][index]

          if (!assetContext) {
            return null
          }

          return {
            // https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/asset-ids
            id: index,
            ...entry,
            ...assetContext,
          }
        })
        .filter((entry) => entry !== null)
    },
    // TODO: we should probably remove this interval and get the data dynamically from somewhere else
    refetchInterval: 3000,
  })
}

export const useFavoriteAssets = () => {
  return useLocalStorageState<string[]>("favorite-assets", { defaultValue: [] })
}

export default function TradeClient() {
  const [selectedAsset, setSelectedAsset] = useQueryState("asset", {
    defaultValue: "BTC",
  })

  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  const [mobileView, setMobileView] = useState<"markets" | "trade">("markets")

  const [isAssetPopoverOpen, setIsAssetPopoverOpen] = useState(false)
  const [favoriteAssets] = useFavoriteAssets()

  const userAddress = useHyperliquidAddressWithFallback()

  const setAllMids = useHyperliquidStore((state) => state.actions.setAllMids)
  const setWebData2 = useHyperliquidStore((state) => state.actions.setWebData2)

  const isDesktop = useIsDesktop()

  useEffect(() => {
    const sub = subscriptionClient.webData2(
      {
        user: userAddress,
      },
      (data) => {
        setWebData2(data)
      }
    )

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setWebData2, userAddress])

  useEffect(() => {
    const sub = subscriptionClient.allMids((data) => {
      setAllMids(data.mids)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setAllMids])

  const hyperliquidMetaQuery = useHyperliquidMetaQuery()

  const derivedAsset = useMemo(() => {
    return (
      hyperliquidMetaQuery.data?.find((entry) => entry.name === selectedAsset) ??
      hyperliquidMetaQuery.data?.[0] ??
      null
    )
  }, [hyperliquidMetaQuery.data, selectedAsset])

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
        ctx: hyperliquidMetaQuery.data?.find((entry) => entry.name === asset),
      }
    })
  }, [favoriteAssets, hyperliquidMetaQuery])

  // TODO: return null for now. handle this later if needed
  if (!derivedAsset) return null

  return (
    <div>
      {isDesktop ? (
        <div className="grid grid-cols-[minmax(900px,_1fr)_320px] gap-1 p-1">
          <div className="flex h-full flex-1 flex-col gap-1">
            <Card className="flex h-10 items-center gap-x-3 px-6 py-1">
              <StarIcon className="stroke-primary size-3" />
              {favoriteAssetsWithCtx.map((asset) => {
                if (!asset.ctx) return null

                const priceChange =
                  (Number(asset.ctx.midPx) - Number(asset.ctx.prevDayPx)) / Number(asset.ctx.midPx)

                return (
                  <Button
                    key={asset.name}
                    className="px-1 text-xs"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedAsset(asset.name)}
                  >
                    {asset.name}
                    <div className="text-muted-foreground ml-1 flex gap-2 font-mono font-medium">
                      {formatCurrency(asset.ctx.midPx)}
                      <div
                        className={cn("flex items-center gap-1", {
                          "text-destructive": Number(priceChange) < 0,
                          "text-primary": Number(priceChange) > 0,
                        })}
                      >
                        <ArrowUpRight
                          className={cn("size-3", {
                            "rotate-90": Number(priceChange) < 0,
                          })}
                        />
                        {formatPercentage(Math.abs(priceChange) * 100)}
                      </div>
                    </div>
                  </Button>
                )
              })}
            </Card>
            <div className="flex flex-col gap-1">
              <Card className="border-border flex shrink-0 items-center gap-10 overflow-hidden border-y px-5 py-[10px]">
                <Popover open={isAssetPopoverOpen} onOpenChange={setIsAssetPopoverOpen}>
                  <PopoverTrigger className="inline-flex h-full min-w-[120px] items-center justify-start gap-2.5">
                    <img className="size-8" src={getAssetLogoHyperliquid(derivedAsset.name)} />
                    <span className="text-base font-semibold">{derivedAsset.name}-USD</span>
                    <ChevronDown className="ml-auto h-5 w-5" />
                  </PopoverTrigger>
                  <AssetsPopoverContent
                    selectedTab={TraderType.PERPS}
                    key={String(isAssetPopoverOpen)}
                    onSelect={setSelectedAsset}
                    onClose={() => setIsAssetPopoverOpen(false)}
                  />
                </Popover>
                <div className="flex items-center gap-4">
                  <div>
                    <div className="font-mono">{formatCurrency(derivedAsset.markPx)}</div>
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground text-xs underline decoration-dashed underline-offset-4">
                          Mark Price
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        Latest price of futures contract
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div>
                    <div className="font-mono">{formatCurrency(derivedAsset.oraclePx)}</div>
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground text-xs underline decoration-dashed underline-offset-4">
                          Oracle Price
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        Real-time price from external price feed
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div>
                    <div className="font-mono">{formatCurrency(derivedAsset.dayNtlVlm)}</div>
                    <div className="text-muted-foreground text-xs">24h Volume</div>
                  </div>
                  <div>
                    <div className="font-mono">{formatCurrency(derivedAsset.openInterest)}</div>
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground text-xs underline decoration-dashed underline-offset-4">
                          Open Interest
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        The total outstanding position of all users on this contract
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div>
                    <div
                      className={cn("text-foreground font-mono", {
                        "text-destructive": Number(derivedAsset.funding) < 0,
                        "text-primary": Number(derivedAsset.funding) > 0,
                      })}
                    >
                      {(Number(derivedAsset.funding) * 100).toPrecision(3)}%
                    </div>
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="text-muted-foreground text-xs underline decoration-dashed underline-offset-4">
                          Funding Rate
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[300px]">
                        The hourly rate at which longs pay shorts (if negative, shorts pay longs)
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </Card>

              {/* 890 is somewhat of a magic number here which represents the entries orderbook is displaying without scrolling */}
              <ResizableDiv
                initialHeight={550}
                minHeight={200}
                maxHeight={890}
                persistKey="trade-perps"
              >
                <div className="flex h-full gap-1">
                  <Card className="flex-1">
                    <TVChartContainer symbolName={`${derivedAsset.name}:${userAddress}`} />
                  </Card>

                  <Card className="flex h-full w-[310px] flex-col overflow-hidden">
                    <OrderbookListing coin={derivedAsset.name} />
                  </Card>
                </div>
              </ResizableDiv>
            </div>

            <Card className="h-[400px]">
              <AccountTable />
            </Card>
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
        <div>
          <Card className="border-border flex shrink-0 items-center gap-4 overflow-hidden border-y px-5 py-[10px]">
            <Popover open={isAssetPopoverOpen} onOpenChange={setIsAssetPopoverOpen}>
              <div className="flex-1">
                <PopoverTrigger className="inline-flex min-w-[120px] items-center justify-start gap-2">
                  <img className="size-6" src={getAssetLogoHyperliquid(derivedAsset.name)} />
                  <span className="font-semibold">{derivedAsset.name}</span>
                  <ChevronDown className="ml-auto h-5 w-5" />
                </PopoverTrigger>
              </div>
              <AssetsPopoverContent
                selectedTab={TraderType.PERPS}
                key={String(isAssetPopoverOpen)}
                onSelect={setSelectedAsset}
                onClose={() => setIsAssetPopoverOpen(false)}
              />
            </Popover>
            <div className="flex-1">
              <div className="font-mono">{formatCurrency(derivedAsset.markPx)}</div>
              <div className="text-muted-foreground text-xs">Mark Price</div>
            </div>
          </Card>
          {mobileView === "markets" ? (
            <Card className="h-[500px]">
              <TVChartContainer symbolName={`${derivedAsset.name}:${userAddress}`} />
            </Card>
          ) : (
            <ActionsContainer
              key={derivedAsset.name}
              assetName={derivedAsset.name}
              maxLeverage={derivedAsset.maxLeverage}
              szDecimals={derivedAsset.szDecimals}
              assetId={derivedAsset.id}
            />
          )}
          {/* TODO: mobile - this overflow auto should be removed and we probably want cards instead of a table */}
          <Card className="flex h-[400px] flex-col overflow-auto">
            <AccountTable />
          </Card>
        </div>
      )}
      {/* mobile navigation bar */}
      <div className="border-border bg-background fixed inset-x-0 bottom-0 flex justify-between border-t lg:hidden">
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
            mobileView === "trade" && "text-primary"
          )}
          onClick={() => setMobileView("trade")}
        >
          <CoinsIcon className="size-4" />
          Trades
        </button>
      </div>
      {(env.NODE_ENV === "development" || env.NEXT_PUBLIC_DEV_ENV === "true") && (
        <div className="bg-background border-border fixed bottom-10 left-[50%] flex -translate-x-[50%] items-center gap-4 rounded border p-2 lg:bottom-4">
          <Label htmlFor="force-test" className="text-sm">
            Force test wallet
          </Label>{" "}
          <Checkbox
            id="force-test"
            checked={forceTestWallet}
            onCheckedChange={(v) => setForceTestWallet(Boolean(v))}
          />
        </div>
      )}
    </div>
  )
}
