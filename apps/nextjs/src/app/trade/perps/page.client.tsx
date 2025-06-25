// TODO: reenable and fix those at the end
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable no-restricted-properties */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import * as hl from "@nktkas/hyperliquid"
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { formatDate, formatDistanceToNow } from "date-fns"
import { BarChartBig, ChevronDown, CoinsIcon, InfoIcon, Loader, StarIcon } from "lucide-react"
import { useQueryState } from "nuqs"
import { toast } from "sonner"
import useLocalStorageState from "use-local-storage-state"
import { privateKeyToAccount } from "viem/accounts" // or other wallet libraries

import {
  useCurrencyFormatter,
  // useMarketTokens
} from "@shotgun/hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import { OrdersTable } from "~/app/(_qa-testing)/orders/_components"
import { Card } from "~/components/Card"
import LoginDialog from "~/components/LoginDialog"
import TVChartContainer from "~/components/TVChartContainer"
import { Badge } from "~/components/ui/Badge"
import Button from "~/components/ui/Button"
import Checkbox from "~/components/ui/Checkbox"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import Input from "~/components/ui/Input"
import { Label } from "~/components/ui/Label"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"
import Slider from "~/components/ui/Slider"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"
import UnderlineTab from "~/components/ui/UnderlineTab"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
// import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import { decodeData } from "~/lib/decoder"
import { httpTransport, infoClient, subscriptionClient } from "./utils"

const TEST_WALLET_PRIVATE_KEY = process.env.NEXT_PUBLIC_HYPERLIQUID_PK as `0x${string}`

const IS_DEBUG = false
const OX_ADDRESS = "0x0000000000000000000000000000000000000000"

const getAssetLogoHyperliquid = (name: string) => {
  return `https://app.hyperliquid.xyz/coins/${name}.svg`
}

// https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/tick-and-lot-size#perp-price-examples
// formatters bellow are based on these docs
// TODO: requires proper testing still
const MAX_DECIMALS = 6
const MAX_PRECISION = 5

const formatHyperliquidPrice = (value: number, szDecimals: number) => {
  const maxDecimalPlaces = value >= 10_000 ? 0 : MAX_DECIMALS - szDecimals

  const parsedValue = Number(value.toFixed(maxDecimalPlaces))

  // parseFloat is used to remove trailing 0s after decimal
  return String(parseFloat(parsedValue.toPrecision(MAX_PRECISION)))
}

const formatHyperliquidSize = (value: number, szDecimals: number) => {
  // parseFloat is used to remove trailing 0s after decimal
  return String(parseFloat(value.toFixed(szDecimals)))
}

const useHyperliquidPrivateKey = () => {
  const [forceTestWallet] = useLocalStorageState("force_test_wallet", {
    defaultValue: false,
  })

  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  return useQuery({
    queryKey: ["decoded", { id: userAccountQuery.data?.wallet.address, isTest: forceTestWallet }],
    queryFn: forceTestWallet
      ? () => TEST_WALLET_PRIVATE_KEY
      : userAccountQuery.data
        ? async () => {
            const data = await decodeData(userAccountQuery.data.wallet.private_key)

            if (!data) {
              throw new Error("Failed to decode data")
            }

            // would be better to do runtime validation with something like zod but we can just assume the hex string is valid for now
            return data as `0x${string}`
          }
        : skipToken,
    staleTime: Infinity,
  })
}

const useHyperliquidAddressWithFallback = () => {
  const [forceTestWallet] = useLocalStorageState("force_test_wallet", {
    defaultValue: false,
  })

  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  if (forceTestWallet) {
    const wallet = privateKeyToAccount(TEST_WALLET_PRIVATE_KEY)
    return wallet.address
  }

  return userAccountQuery.data?.wallet.address ?? OX_ADDRESS
}

const useExchangeClient = () => {
  const hyperliquidPrivateKey = useHyperliquidPrivateKey()

  return useQuery({
    queryKey: ["exchangeClient", hyperliquidPrivateKey],
    queryFn: hyperliquidPrivateKey.data
      ? () => {
          const wallet = privateKeyToAccount(hyperliquidPrivateKey.data)
          return new hl.ExchangeClient({ transport: httpTransport, wallet })
        }
      : skipToken,
    staleTime: Infinity,
  })
}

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
  // TODO: add more tabs and relevant data
  // {
  //   key: "topTraders",
  //   label: "Top Traders",
  // },
  // {
  //   key: "topOpenPositions",
  //   label: "Top Open Positions",
  // },
] as const
type TableTab = (typeof tableTabs)[number]["key"]

const filterTabs = ["Market", "Limit"] as const
type FilterTab = (typeof filterTabs)[number]

// TODO: wrapped this in memo just to avoid transitions with underline tab
// this could be avoided by better composition but not mandatory for now
const AccountTable = React.memo(
  ({ allMids, webData2 }: { allMids?: hl.AllMids; webData2?: hl.WsWebData2 }) => {
    const [activeTableTab, setActiveTableTab] = useState<TableTab>(tableTabs[0].key)

    const [userFills, setUserFills] = useState<hl.WsUserFills>()

    const userAddress = useHyperliquidAddressWithFallback()

    const exhangeClientQuery = useExchangeClient()

    useEffect(() => {
      const sub = subscriptionClient.userFills({ user: userAddress }, (data) => {
        setUserFills(data)
      })

      return () => {
        void sub.then((sub) => sub.unsubscribe())
      }
    }, [userAddress])

    const { formatCurrency } = useCurrencyFormatter()

    const tpSlOrdersPerCoin = useMemo(() => {
      const coinOrderMap: Record<string, hl.FrontendOrder[]> = {}

      webData2?.openOrders
        .filter((order) => order.isPositionTpsl)
        .forEach((order) => {
          coinOrderMap[order.coin] = [...(coinOrderMap[order.coin] ?? []), order]
        })

      return coinOrderMap
    }, [webData2])

    const computedPositions = useMemo(() => {
      return (
        webData2?.clearinghouseState.assetPositions.map((entry) => {
          const tpSlOrders = tpSlOrdersPerCoin[entry.position.coin] ?? []

          return {
            ...entry,
            // match either 'Take Profit Market' or 'Take Profit Limit'
            takeProfit: tpSlOrders.find((order) => order.orderType.includes("Take Profit")) ?? null,
            // match either 'Stop Market' or 'Stop Limit'
            stopLoss: tpSlOrders.find((order) => order.orderType.includes("Stop")) ?? null,
          }
        }) ?? []
      )
    }, [webData2, tpSlOrdersPerCoin])

    return (
      <div className="flex flex-col">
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
                label += ` (${webData2?.openOrders.length})`
              }

              return { value: tab.key, label }
            })}
          />
        </div>

        {activeTableTab === "openPositions" && (
          <div>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2 text-left">Asset</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-left">Size</th>
                  <th className="p-2 text-left">Position Value</th>
                  <th className="p-2 text-left">Unr. PnL</th>
                  <th className="p-2 text-left">Entry Price</th>
                  <th className="p-2 text-left">Margin</th>
                  <th className="p-2 text-left">Liq. Price</th>
                  <th className="p-2 text-left">Close</th>
                  <th className="p-2 text-left">TP/SL</th>
                </tr>
              </thead>
              <tbody>
                {computedPositions.map((entry) => {
                  const size = Number(entry.position.szi)
                  const dir = size > 0 ? "long" : "short"

                  return (
                    <tr key={entry.position.coin}>
                      <td className="p-2">
                        <div className="flex items-center gap-x-2">
                          <img
                            src={getAssetLogoHyperliquid(entry.position.coin)}
                            className="h-5 w-5"
                          />
                          <div>
                            <div className="font-medium">{entry.position.coin}</div>
                            <div className="text-muted-foreground medium text-xs">
                              {entry.position.leverage.value}x
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-2">
                        <Badge
                          className="inline-flex font-semibold uppercase"
                          variant={dir === "short" ? "destructive" : "positive"}
                        >
                          {dir === "short" ? "Short" : "Long"}
                        </Badge>
                      </td>
                      <td className="p-2 text-[var(--side-color)]">
                        {Math.abs(size)} {entry.position.coin}
                      </td>
                      <td className="p-2">{formatCurrency(entry.position.positionValue)}</td>
                      <td
                        className={cn("p-2", {
                          "text-destructive": Number(entry.position.unrealizedPnl) < 0,
                          "text-primary": Number(entry.position.unrealizedPnl) > 0,
                        })}
                      >
                        {formatCurrency(entry.position.unrealizedPnl)}
                      </td>
                      <td className="p-2">{formatCurrency(entry.position.entryPx)}</td>
                      <td className="p-2">{formatCurrency(entry.position.marginUsed)}</td>
                      <td className="p-2">{formatCurrency(entry.position.liquidationPx)}</td>
                      <td className="p-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="link" className="text-primary">
                              Market
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Market Close</DialogTitle>
                            </DialogHeader>
                            <DialogBody>
                              <p>This will attempt to immediately close the position.</p>
                            </DialogBody>
                            <DialogFooter>
                              <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                              </DialogClose>
                              <DialogClose asChild>
                                <Button
                                  // looking into hyperliquid client, it seems canceling is just making an order on the opposite direction
                                  onClick={async () => {
                                    if (!exhangeClientQuery.data || !webData2) {
                                      return
                                    }

                                    const assetIndex = webData2.meta.universe.findIndex(
                                      (a) => a.name === entry.position.coin
                                    )
                                    const asset = webData2.meta.universe.find(
                                      (a) => a.name === entry.position.coin
                                    )

                                    if (!asset) return

                                    const midPrice = allMids?.[entry.position.coin]

                                    // direction of the cancelation order
                                    const oppositeDir = dir === "short" ? "long" : "short"

                                    try {
                                      await exhangeClientQuery.data.order({
                                        grouping: "na",
                                        orders: [
                                          {
                                            a: assetIndex,
                                            // closing should make the opposite direction
                                            b: oppositeDir === "long",
                                            p:
                                              oppositeDir === "long"
                                                ? formatHyperliquidPrice(
                                                    Number(midPrice) * 1.1,
                                                    asset.szDecimals
                                                  )
                                                : formatHyperliquidPrice(
                                                    Number(midPrice) * 0.9,
                                                    asset.szDecimals
                                                  ),
                                            r: true, // hyperliquid sets this to true when "cancelling"
                                            s: String(Math.abs(Number(entry.position.szi))),
                                            t: {
                                              limit: {
                                                tif: "FrontendMarket",
                                              },
                                            },
                                          },
                                        ],
                                      })
                                    } catch (e) {
                                      if (e instanceof Error) {
                                        toast.error(e.message)
                                      } else {
                                        toast.error("There was an error closing the order")
                                      }
                                    }
                                  }}
                                >
                                  Confirm
                                </Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="link" className="text-primary">
                              Limit
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Limit Close</DialogTitle>
                            </DialogHeader>
                            <DialogBody>
                              <p>TODO: Not Implemented yet</p>
                              <p>This will attempt to immediately close the position.</p>
                            </DialogBody>
                            <DialogFooter>
                              <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                              </DialogClose>
                              <DialogClose asChild>
                                <Button
                                  onClick={() => {
                                    alert("TODO: implement limit close")
                                  }}
                                >
                                  Confirm
                                </Button>
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </td>
                      <td className="p-2">
                        {entry.takeProfit?.triggerPx ?? "--"} / {entry.stopLoss?.triggerPx ?? "--"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTableTab === "limitOrders" && (
          <div>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Asset</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-left">Size</th>
                  <th className="p-2 text-left">Price</th>
                </tr>
              </thead>
              <tbody>
                {webData2?.openOrders.map((entry) => {
                  return (
                    <tr key={entry.oid}>
                      <td className="p-2">{formatDistanceToNow(entry.timestamp)} ago</td>
                      <td className="p-2">
                        <div className="flex items-center gap-x-2">
                          <img src={getAssetLogoHyperliquid(entry.coin)} className="h-5 w-5" />
                          <div>
                            <div className="font-medium">{entry.coin}</div>
                            {/* <div className="text-muted-foreground medium text-xs">
                          {entry.position.leverage.value}x
                        </div> */}
                          </div>
                        </div>
                      </td>
                      <td className="p-2">
                        <Badge
                          className="inline-flex font-semibold uppercase"
                          variant={entry.side === "A" ? "destructive" : "positive"}
                        >
                          {entry.side === "A" ? "Buy" : "Sell"}
                        </Badge>
                      </td>
                      <td className="p-2 text-[var(--side-color)]">
                        {entry.sz} {entry.coin}
                      </td>

                      <td className="p-2">{formatCurrency(entry.limitPx)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTableTab === "tradeHistory" && (
          <div className="overflow-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Asset</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-left">Size</th>
                  <th className="p-2 text-left">Price</th>
                </tr>
              </thead>
              <tbody>
                {userFills?.fills
                  .sort((a, b) => b.time - a.time)
                  .map((entry, index) => {
                    return (
                      <tr key={`${entry.oid}_${index}`}>
                        <td className="p-2">{formatDistanceToNow(entry.time)} ago</td>
                        <td className="p-2">
                          <div className="flex items-center gap-x-2">
                            <img src={getAssetLogoHyperliquid(entry.coin)} className="h-5 w-5" />
                            <div>
                              <div className="font-medium">{entry.coin}</div>
                              {/* <div className="text-muted-foreground medium text-xs">
                          {entry.position.leverage.value}x
                        </div> */}
                            </div>
                          </div>
                        </td>
                        <td className="p-2">
                          <Badge
                            className="inline-flex font-semibold uppercase"
                            variant={entry.side === "A" ? "destructive" : "positive"}
                          >
                            {entry.side === "A" ? "Buy" : "Sell"}
                          </Badge>
                        </td>
                        <td className="p-2 text-[var(--side-color)]">
                          {entry.sz} {entry.coin}
                        </td>

                        <td className="p-2">{formatCurrency(entry.px)}</td>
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
)

type TakeProfitStopLossState = {
  mode: "numerical" | "percentage"
  value: string
}

const ActionsContainer = ({
  assetName,
  maxLeverage,
  midPrice,
  szDecimals,
  assetId,
  webData2,
}: {
  assetName: string
  maxLeverage: number
  midPrice: string
  szDecimals: number
  assetId: number
  webData2?: hl.WsWebData2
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

  const [activeAssetData, setActiveAssetData] = useState<hl.WsActiveAssetData>()

  const userAddress = useHyperliquidAddressWithFallback()
  const exhangeClientQuery = useExchangeClient()

  const updateLeverageMutation = useMutation({
    mutationFn: async (args: hl.UpdateLeverageParameters) => {
      if (!exhangeClientQuery.data) {
        return
      }

      await exhangeClientQuery.data.updateLeverage(args)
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
  }, [assetName, userAddress])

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
      <div className="flex justify-center gap-1 px-4 py-3">
        <button
          onClick={() => {
            setIntent("long")
          }}
          className={cn("w-full rounded-md px-3 py-2 font-semibold", {
            "text-primary-foreground bg-primary": intent === "long",
          })}
        >
          Long
        </button>
        <button
          onClick={() => {
            setIntent("short")
          }}
          className={cn("w-full rounded-md px-3 py-2 font-semibold", {
            "text-primary-foreground bg-destructive": intent === "short",
          })}
        >
          Short
        </button>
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
                Reduce Only: An order that reduces a current position as opposed to opening a new
                position in the opposite direction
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
            if (!exhangeClientQuery.data) {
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
              await exhangeClientQuery.data.order({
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

const OrderbookListing = ({ coin, midPrice }: { coin: string; midPrice: string }) => {
  const [activeTab, setActiveTab] = useState<(typeof orderbookTabs)[number]["key"]>(
    orderbookTabs[0].key
  )
  const [coinTrades, setCoinTrades] = useState<hl.WsTrade[]>([])
  const [l2BookData, setL2BookData] = useState<hl.Book>()

  const [displayAsset, setDisplayAsset] = useState<"base" | "usd">("base")
  const [selectedTickOption, setSelectedTickOption] = useState<string | null>(null)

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
    priceTicks.find((entry) => entry.label === Number(selectedTickOption)) ?? priceTicks[0]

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

    const bidsFiltered = l2BookData.levels[0].filter((_, index) => index < 8)
    const asksFiltered = l2BookData.levels[1].filter((_, index) => index < 8)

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
                  setSelectedTickOption(val)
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

          <div>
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
          <div className="py-1">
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

const useHyperliquidMetaQuery = () => {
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

const AssetsPopoverContent = ({
  assets,
  favoriteAssets,
  setFavoriteAssets,
  onSelect,
  onClose,
}: {
  assets: ReturnType<typeof useHyperliquidMetaQuery>["data"]
  favoriteAssets: string[]
  setFavoriteAssets: (assets: string[]) => void
  onSelect: (coin: string) => void
  onClose: () => void
}) => {
  const [searchTerm, setSearchTerm] = useState("")

  const [animateParent] = useAutoAnimate()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <PopoverContent className="w-[830px]" align="start">
      <div className="p-4">
        <Input
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="max-h-[400px] overflow-auto">
        <table>
          <thead>
            <tr className="border-b-border border-b">
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                Symbol
              </th>
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                Last Price
              </th>
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                24h Change
              </th>
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                8h Funding
              </th>
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                Volume
              </th>
              <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
                Open Interest
              </th>
            </tr>
          </thead>
          <tbody ref={animateParent}>
            {assets
              ?.filter((entry) => {
                return (
                  !entry.isDelisted && entry.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
              })
              .map((entry) => {
                return {
                  ...entry,
                  isFavorite: favoriteAssets.includes(entry.name),
                }
              })
              .sort((a, b) => {
                if (a.isFavorite && !b.isFavorite) {
                  return -1
                }

                if (!a.isFavorite && b.isFavorite) {
                  return 1
                }

                return Number(b.oraclePx) - Number(a.oraclePx)
              })
              .map((entry) => {
                const priceChange =
                  (Number(entry.oraclePx) - Number(entry.prevDayPx)) / Number(entry.oraclePx)

                return (
                  <tr
                    key={entry.name}
                    className="hover:bg-background/50 border-b-border cursor-pointer border-b text-xs"
                    onClick={() => {
                      onSelect(entry.name)
                      onClose()
                    }}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-x-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()

                            if (entry.isFavorite) {
                              setFavoriteAssets(
                                favoriteAssets.filter((asset) => asset !== entry.name)
                              )
                            } else {
                              setFavoriteAssets([...favoriteAssets, entry.name])
                            }
                          }}
                        >
                          <StarIcon
                            className={cn(
                              "size-3",
                              entry.isFavorite
                                ? "stroke-primary"
                                : "stroke-text-muted hover:stroke-text-secondary"
                            )}
                          />
                        </button>
                        <div className="flex items-center gap-x-2">
                          <img src={getAssetLogoHyperliquid(entry.name)} className="h-5 w-5" />
                          <div className="font-medium underline">{entry.name}</div>
                          <Badge size="sm">{entry.maxLeverage}x</Badge>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">{formatCurrency(entry.oraclePx)}</td>
                    <td
                      className={cn("px-4 py-2.5", {
                        "text-destructive": Number(priceChange) < 0,
                        "text-primary": Number(priceChange) > 0,
                      })}
                    >
                      {formatPercentage(priceChange)}
                    </td>
                    <td className="px-4 py-2.5">{(Number(entry.funding) * 100).toFixed(4)}%</td>
                    <td className="px-4 py-2.5">{formatCurrency(entry.dayNtlVlm)}</td>
                    <td className="px-4 py-2.5">{formatCurrency(entry.openInterest)}</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
    </PopoverContent>
  )
}

export default function TradeClient() {
  const [selectedAsset, setSelectedAsset] = useQueryState("asset", {
    defaultValue: "BTC",
  })

  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force_test_wallet", {
    defaultValue: false,
  })

  const [mobileView, setMobileView] = useState<"markets" | "trade">("markets")

  const [isAssetPopoverOpen, setIsAssetPopoverOpen] = useState(false)
  const [favoriteAssets, setFavoriteAssets] = useState<string[]>([])

  const [allMidsData, setAllMidsData] = useState<hl.AllMids>()
  const [webData2, setWebData2] = useState<hl.WsWebData2>()

  const userAddress = useHyperliquidAddressWithFallback()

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
  }, [userAddress])

  useEffect(() => {
    const sub = subscriptionClient.allMids((data) => {
      setAllMidsData(data.mids)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [])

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

  const favoriteAssetsWithPrice = useMemo(() => {
    return favoriteAssets.map((asset) => {
      return {
        name: asset,
        price: hyperliquidMetaQuery.data?.find((entry) => entry.name === asset)?.oraclePx ?? 0,
      }
    })
  }, [favoriteAssets, hyperliquidMetaQuery])

  // TODO: return null for now. handle this later if needed
  if (!derivedAsset) return null

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="border-border hidden items-center gap-x-3 border-y px-6 py-2 lg:flex">
        <StarIcon className="stroke-primary mr-1 size-3" />
        {favoriteAssetsWithPrice.map((asset) => (
          <Button
            key={asset.name}
            variant="ghost"
            size="sm"
            onClick={() => setSelectedAsset(asset.name)}
          >
            {asset.name}-USD
            <span className="ml-2 font-mono font-medium">{formatCurrency(asset.price)}</span>
          </Button>
        ))}
      </div>
      {isDesktop ? (
        <div className="flex flex-1 gap-1 p-1">
          <div className="flex h-full flex-1 flex-col gap-1">
            <div className="flex flex-col gap-1">
              <Card className="border-border flex shrink-0 items-center gap-4 overflow-hidden border-y px-5 py-[10px]">
                <Popover open={isAssetPopoverOpen} onOpenChange={setIsAssetPopoverOpen}>
                  <PopoverTrigger className="inline-flex min-w-[120px] items-center justify-start gap-2">
                    <img className="size-6" src={getAssetLogoHyperliquid(derivedAsset.name)} />
                    <span className="font-semibold">{derivedAsset.name}</span>
                    <ChevronDown className="ml-auto h-5 w-5" />
                  </PopoverTrigger>
                  <AssetsPopoverContent
                    key={String(isAssetPopoverOpen)}
                    assets={hyperliquidMetaQuery.data}
                    favoriteAssets={favoriteAssets}
                    setFavoriteAssets={setFavoriteAssets}
                    onSelect={setSelectedAsset}
                    onClose={() => setIsAssetPopoverOpen(false)}
                  />
                </Popover>
                <div>
                  <div className="font-mono">{formatCurrency(derivedAsset.markPx)}</div>
                  <div className="text-muted-foreground text-xs">Mark Price</div>
                </div>
                <div>
                  <div className="font-mono">{formatCurrency(derivedAsset.oraclePx)}</div>
                  <div className="text-muted-foreground text-xs">Oracle Price</div>
                </div>
                <div>
                  <div className="font-mono">{formatCurrency(derivedAsset.dayNtlVlm)}</div>
                  <div className="text-muted-foreground text-xs">24h Volume</div>
                </div>
                <div>
                  <div className="font-mono">{formatCurrency(derivedAsset.openInterest)}</div>
                  <div className="text-muted-foreground text-xs">Open Interest</div>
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
                  <div className="text-muted-foreground text-xs">Funding Rate</div>
                </div>
              </Card>

              <div className="flex h-[550px] gap-1 overflow-hidden">
                <Card className="flex-1">
                  <TVChartContainer symbolName={`${derivedAsset.name}:${userAddress}`} />
                </Card>

                <Card className="flex h-full w-[310px] flex-col overflow-hidden">
                  <OrderbookListing
                    coin={derivedAsset.name}
                    midPrice={allMidsData?.[derivedAsset.name] ?? "0"}
                  />
                </Card>
              </div>
            </div>

            <Card className="flex h-[400px] flex-col">
              <AccountTable allMids={allMidsData} webData2={webData2} />
            </Card>
          </div>

          {/* TODO: This section was sligthly shrinked vs figma spec as it looks better imo
          confirm with salomanos  */}
          <Card className="h-full w-[320px]">
            <ActionsContainer
              key={derivedAsset.name}
              assetName={derivedAsset.name}
              maxLeverage={derivedAsset.maxLeverage}
              midPrice={allMidsData?.[derivedAsset.name] ?? derivedAsset.midPx ?? "0"}
              szDecimals={derivedAsset.szDecimals}
              assetId={derivedAsset.id}
              webData2={webData2}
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
                key={String(isAssetPopoverOpen)}
                assets={hyperliquidMetaQuery.data}
                favoriteAssets={favoriteAssets}
                setFavoriteAssets={setFavoriteAssets}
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
              midPrice={allMidsData?.[derivedAsset.name] ?? derivedAsset.midPx ?? "0"}
              szDecimals={derivedAsset.szDecimals}
              assetId={derivedAsset.id}
              webData2={webData2}
            />
          )}
          {/* TODO: mobile - this overflow auto should be removed and we probably want cards instead of a table */}
          <Card className="flex h-[400px] flex-col overflow-auto">
            <AccountTable allMids={allMidsData} webData2={webData2} />
          </Card>
        </div>
      )}
      {/* mobile navigation bar */}
      <div className="border-border bg-background fixed inset-x-0 bottom-0 flex justify-between border-t lg:hidden">
        <button
          className="inline-flex h-12 flex-1 items-center justify-center gap-x-2"
          onClick={() => setMobileView("markets")}
        >
          <BarChartBig className="text-primary size-4" />
          Markets
        </button>
        <button
          className="inline-flex h-12 flex-1 items-center justify-center gap-x-2"
          onClick={() => setMobileView("trade")}
        >
          <CoinsIcon className="text-primary size-4" />
          Trades
        </button>
      </div>
      {(process.env.NODE_ENV === "development" || env.NEXT_PUBLIC_DEV_ENV === "true") && (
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
