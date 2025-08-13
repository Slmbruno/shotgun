import { useEffect, useMemo, useState } from "react"
import { Info } from "lucide-react"
import { toast } from "sonner"

import { useExchangeClient, useHyperliquidAddressWithFallback } from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import TabSwitchV2 from "../../spot/_components/TabSwitchV2"
import MainTab from "~/components/MainTab"
import { Button, Checkbox, Input, Slider } from "~/components/ui"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import { Label } from "~/components/ui/Label"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { useHyperliquidStore } from "../hyperliquid-store"
import {
  formatHyperliquidPrice,
  formatHyperliquidSize,
  getAssetLogoHyperliquid,
  subscriptionClient,
} from "../utils"
import DepositUSDCDialog from "./deposit-dialog"
import LeverageDialog from "./leverage-dialog"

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

  const isDesktop = useIsDesktop()

  const [filterTab, setFilterTab] = useState<FilterTab>(filterTabs[0])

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

  const allMids = useHyperliquidStore((state) => state.allMids)
  const midPrice = allMids?.[assetName] ?? "0"

  const activeAssetData = useHyperliquidStore((state) => state.activeAssetData)
  const setActiveAssetData = useHyperliquidStore((state) => state.actions.setActiveAssetData)

  const userAddress = useHyperliquidAddressWithFallback()
  const exchangeClientQuery = useExchangeClient()

  const webData2 = useHyperliquidStore((state) => state.webData2)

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

  // if the asset is base (BTC, ETH, etc) then we want to display the size in base
  // otherwise fallback to 2 which is the expected for USDC
  const maxSizeInputDecimals = orderDisplayAsset === "base" ? szDecimals : 2

  const leverage = activeAssetData?.leverage.value ?? 1

  const availableToTrade =
    intent === "long"
      ? Number(activeAssetData?.availableToTrade[0] ?? 0)
      : Number(activeAssetData?.availableToTrade[1] ?? 0)

  // goal here is to round numbers like 4.337 to 4.33 thus why toFixed won't work
  // TODO: there is still a possible UX improvement
  // lets say user sets max which by that time is 9.88
  // max can change in the mean time to a lower value due to asset price shifts which causes the form to be invalid
  const scale = Math.pow(10, maxSizeInputDecimals)
  const availableToTradeLeverageAdjusted = Math.floor(availableToTrade * leverage * scale) / scale

  const derivedPrice = filterTab === "Limit" ? price : midPrice

  const { tpPrice, tpPercentage } = useMemo(() => {
    if (takeProfitState.value === "") {
      return { tpPrice: "", tpPercentage: "" }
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

  // TODO: calculate liquidation price
  const liquidationPrice = useMemo(() => {
    if (Number(amount) === 0 || leverage === 0) {
      return null
    }

    // https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations

    const positionSize = Number(amount) / Number(derivedPrice)

    // liq_price = price - side * margin_available / position_size / (1 - l * side)
    // l = 1 / MAINTENANCE_LEVERAGE

    // side = 1 for long and -1 for short
    // margin_available (cross) = account_value - maintenance_margin_required
    // margin_available (isolated) = isolated_margin - maintenance_margin_required

    const side = intent === "long" ? 1 : -1

    // TODO: this might be wrong
    const l = 1 / leverage

    const marginAvailable = availableToTrade * 0.975

    const computedLiquidationPrice =
      Number(derivedPrice) - (side * marginAvailable) / positionSize / (1 - l * side)

    return computedLiquidationPrice > 0 ? computedLiquidationPrice : null
  }, [amount, availableToTrade, derivedPrice, intent, leverage]) // You might need more dependencies like 'walletBalance', 'mmr'

  const placeOrder = () => {
    // TODO: move this to use mutation
    if (!exchangeClientQuery.data) {
      return
    }

    // Not sure if validating this makes sense because the validation logic on the api side is not as trivial
    // and sometimes conditions might mismatch
    if (Number(amount) < 10) {
      toast.error("Order must have minimum value of $10")
      return
    }

    const size =
      orderDisplayAsset === "base"
        ? Number(amount)
        : // if size is usd we need to convert it to base
          Number(amount) / Number(derivedPrice)

    const isLong = intent === "long"
    const formattedSize = formatHyperliquidSize(size, szDecimals)

    const spread = filterTab === "Limit" ? 0 : 0.1

    const orderResponse = exchangeClientQuery.data.order({
      grouping: "na",
      orders: [
        {
          a: assetId,
          b: isLong,
          p: isLong
            ? formatHyperliquidPrice(Number(derivedPrice) * (1 + spread), szDecimals)
            : formatHyperliquidPrice(Number(derivedPrice) * (1 - spread), szDecimals),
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

    toast.promise(orderResponse, {
      loading: "Placing order...",
      success: "Order placed",
      error: (e) => {
        if (e instanceof Error) {
          if (e.message.includes("Order must have minimum value of $10")) {
            return "Order must have minimum value of $10"
          } else {
            return e.message
          }
        } else {
          return "There was an error placing the order"
        }
      },
    })
  }

  if (isDesktop) {
    return (
      <div>
        <div className="border-b p-2">
          <TabSwitchV2
            role="intent-tab"
            activeTab={intent}
            onChange={setIntent}
            className="font-semibold"
            tabs={[
              { label: "Long", value: "long" },
              { label: "Short", value: "short" },
            ]}
          />
        </div>

        <div className="flex items-center justify-between border-b px-2">
          <MainTab
            role="orderType"
            activeTab={filterTab}
            onChange={setFilterTab}
            tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
          />

          <LeverageDialog
            leverage={leverage}
            maxLeverage={maxLeverage}
            assetId={assetId}
            leverageType={activeAssetData?.leverage.type}
          />
        </div>

        <div className="flex flex-col gap-2 px-3 py-2">
          {filterTab === "Limit" && (
            <div className="flex gap-2">
              <Input
                className="flex-1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="LimitPrice (USD)"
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

          <div className="bg-border/50 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-foreground-tertiary text-xs">USDC Buy Amount</div>
              <div className="text-foreground-tertiary text-xs">{assetName}</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="flex-1 border-none hover:bg-transparent!"
                inputClassname="text-xl text-foreground font-medium px-0"
              />

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <div className="text-foreground-tertiary text-lg">
                  {derivedPrice
                    ? formatHyperliquidSize(Number(amount) / Number(derivedPrice), szDecimals)
                    : 0}
                </div>
                <img src={getAssetLogoHyperliquid(assetName)} alt="" className="size-5" />
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-4 mb-5 w-full">
            <Slider
              className="pb-8"
              max={availableToTradeLeverageAdjusted}
              step={availableToTradeLeverageAdjusted / 50}
              onValueChange={(v) => {
                if (v[0] === undefined) return

                setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
              }}
              value={[Number(amount)]}
            />

            {/* TODO: this could be dynamic later on */}
            {/* Check other sliders like limit / market close for same cleanup */}
            <div className="absolute inset-0 -z-10 mt-4">
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-0 text-xs transition-all",
                  Number(amount) > 0 && "text-foreground"
                )}
              >
                0%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                  Number(amount) >= 0.25 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                25%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                  Number(amount) >= 0.5 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                50%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                  Number(amount) >= 0.75 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                75%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute right-0 text-xs transition-all",
                  Number(amount) ===
                    Number(availableToTradeLeverageAdjusted.toFixed(maxSizeInputDecimals)) &&
                    "text-foreground"
                )}
              >
                100%
              </div>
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
                  <Info className="ml-2 h-3 w-3" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  This order will not open a new position no matter how large the order size is. It
                  will compare to the existing position at the time of execution
                </TooltipContent>
              </Tooltip>
            </Label>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="tpSl"
                  checked={tpSlEnabled}
                  onCheckedChange={(v) => setTpSlEnabled(Boolean(v))}
                />

                <Label htmlFor="tpSl" className="flex items-center">
                  TP / SL
                </Label>
              </div>

              <div className="flex items-center gap-1">
                <p className="text-foreground-secondary">Est. Liq. Price </p>
                <p>{liquidationPrice ? formatCurrency(liquidationPrice) : "N/A"}</p>
              </div>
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

        <div className="flex flex-col gap-3 px-4 py-3">
          {Number(webData2?.clearinghouseState.withdrawable) === 0 ? (
            <DepositUSDCDialog />
          ) : (
            <Button
              className="w-full font-semibold text-black transition-colors"
              variant={intent === "long" ? "positive" : "destructive"}
              disabled={!isFormValid || notEnoughMargin}
              onClick={() => placeOrder()}
            >
              {notEnoughMargin
                ? "Not Enough Margin"
                : `${intent === "long" ? "Long" : "Short"} ${leverage}x ${assetName}`}
            </Button>
          )}
        </div>

        <div className="text-foreground-secondary flex flex-col gap-2 border-t p-3">
          <div className="flex justify-between">
            <p>Available Balance</p>
            <p>{formatCurrency(availableToTrade)}</p>
          </div>
          <div className="flex justify-between">
            <p>Current Position</p>
            <p
              className={cn({
                "text-destructive": Number(currentPosition) < 0,
                "text-positive": Number(currentPosition) > 0,
              })}
            >
              {currentPosition ?? 0} {assetName}
            </p>
          </div>
          <div className="flex justify-between">
            <p>Perps Account Value</p>
            <p>{formatCurrency(webData2?.clearinghouseState.marginSummary.accountValue)}</p>
          </div>
        </div>
      </div>
    )
  }
  return (
    <Drawer>
      <div className="flex items-center gap-4 p-4">
        <DrawerTrigger asChild>
          <Button
            variant="positive"
            className="w-full text-black"
            onClick={() => setIntent("long")}
          >
            Long
          </Button>
        </DrawerTrigger>

        <DrawerTrigger asChild>
          <Button variant="destructive" className="w-full" onClick={() => setIntent("short")}>
            Short
          </Button>
        </DrawerTrigger>
      </div>

      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            {intent === "long" ? "Long" : "Short"} {leverage}x {assetName}
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex items-center justify-between border-b px-2">
          <MainTab
            role="orderType"
            activeTab={filterTab}
            onChange={setFilterTab}
            tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
          />

          <LeverageDialog
            leverage={leverage}
            maxLeverage={maxLeverage}
            assetId={assetId}
            leverageType={activeAssetData?.leverage.type}
          />
        </div>

        <div className="flex flex-col gap-2 px-3 py-2">
          {filterTab === "Limit" && (
            <div className="flex gap-2">
              <Input
                className="flex-1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="LimitPrice (USD)"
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

          <div className="bg-border/50 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-foreground-tertiary text-xs">USDC Buy Amount</div>
              <div className="text-foreground-tertiary text-xs">{assetName}</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="flex-1 border-none hover:bg-transparent!"
                inputClassname="text-xl text-foreground font-medium px-0"
              />

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <div className="text-foreground-tertiary text-lg">
                  {derivedPrice
                    ? formatHyperliquidSize(Number(amount) / Number(derivedPrice), szDecimals)
                    : 0}
                </div>
                <img src={getAssetLogoHyperliquid(assetName)} alt="" className="size-5" />
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-4 mb-5 w-full">
            <Slider
              className="pb-8"
              max={availableToTradeLeverageAdjusted}
              step={availableToTradeLeverageAdjusted / 50}
              onValueChange={(v) => {
                if (v[0] === undefined) return

                setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
              }}
              value={[Number(amount)]}
            />

            {/* TODO: this could be dynamic later on */}
            {/* Check other sliders like limit / market close for same cleanup */}
            <div className="absolute inset-0 -z-10 mt-4">
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-0 text-xs transition-all",
                  Number(amount) > 0 && "text-foreground"
                )}
              >
                0%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                  Number(amount) >= 0.25 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                25%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                  Number(amount) >= 0.5 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                50%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                  Number(amount) >= 0.75 * availableToTradeLeverageAdjusted && "text-foreground"
                )}
              >
                75%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute right-0 text-xs transition-all",
                  Number(amount) ===
                    Number(availableToTradeLeverageAdjusted.toFixed(maxSizeInputDecimals)) &&
                    "text-foreground"
                )}
              >
                100%
              </div>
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
                  <Info className="ml-2 h-3 w-3" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[300px]">
                  This order will not open a new position no matter how large the order size is. It
                  will compare to the existing position at the time of execution
                </TooltipContent>
              </Tooltip>
            </Label>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="tpSl"
                  checked={tpSlEnabled}
                  onCheckedChange={(v) => setTpSlEnabled(Boolean(v))}
                />

                <Label htmlFor="tpSl" className="flex items-center">
                  TP / SL
                </Label>
              </div>

              <div className="flex items-center gap-1">
                <p className="text-foreground-secondary">Est. Liq. Price </p>
                <p>{liquidationPrice ? formatCurrency(liquidationPrice) : "N/A"}</p>
              </div>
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

        <div className="flex flex-col gap-3 px-4 py-3">
          {Number(webData2?.clearinghouseState.withdrawable) === 0 ? (
            <DepositUSDCDialog />
          ) : (
            <Button
              className="w-full font-semibold text-black transition-colors"
              variant={intent === "long" ? "positive" : "destructive"}
              disabled={!isFormValid || notEnoughMargin}
              onClick={() => placeOrder()}
            >
              {notEnoughMargin
                ? "Not Enough Margin"
                : `${intent === "long" ? "Long" : "Short"} ${leverage}x ${assetName}`}
            </Button>
          )}
        </div>

        <div className="text-foreground-secondary flex flex-col gap-2 border-t p-3">
          <div className="flex justify-between">
            <p>Available Balance</p>
            <p>{formatCurrency(availableToTrade)}</p>
          </div>
          <div className="flex justify-between">
            <p>Current Position</p>
            <p
              className={cn({
                "text-destructive": Number(currentPosition) < 0,
                "text-positive": Number(currentPosition) > 0,
              })}
            >
              {currentPosition ?? 0} {assetName}
            </p>
          </div>
          <div className="flex justify-between">
            <p>Perps Account Value</p>
            <p>{formatCurrency(webData2?.clearinghouseState.marginSummary.accountValue)}</p>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default ActionsContainer
