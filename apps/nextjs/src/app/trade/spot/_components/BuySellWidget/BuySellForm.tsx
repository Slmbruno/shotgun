import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { usePreserveInputCaretPosition } from "@react-awesome/use-preserve-input-caret-position"
import { Check, Pen, Wallet } from "lucide-react"
import { toast } from "sonner"

import useSendTransactions from "../../_hooks/useSendTransactions"
import { useCurrencyFormatter, useDebounce, useSolPrice } from "@shotgun/hooks"
import { useExecuteLimitOrderMutation } from "@shotgun/hooks/execution"
import { useSwapSimulation } from "~/app/swap/_hooks/useSwapSimulation"

import Migrating from "~/app/trenches/_components/Migrating"
import MainTab from "~/components/MainTab"
import { Button, Input, Separator, Slider } from "~/components/ui"

import { OrderType } from "@shotgun/types/execution"
import { SOLANA_DECIMALS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { InstantTradingAmounts } from "@shotgun/zustand/useSettingsStore"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../../useSpotTradingStore"
import { getMarketData } from "../../utils"
import ClickableInput from "../ClickableInput"
import { useUserPendingLimitOrders } from "../SpotLimitOrdersTable/utils"
import useValidateTradeAmount from "../useValidateTradeAmount"
import { useWalletBalancesStore } from "../useWalletBalancesStore"
import WalletSelectionDropdown from "../WalletSelectionDropdown"
import { computeTargetPrice, parseInputValue } from "./utils"

export const MIN_SOL_BUY_AMOUNT = 0.0001

// TODO: add Advanced tab as "Adv."
const filterTabs = ["Market", "Limit"] as const
type FilterTab = (typeof filterTabs)[number]

type Props = {
  initialTradeType: OrderType
}

const BuySellForm = ({ initialTradeType }: Props) => {
  const [inputValue, setInputValue] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [outAmount, setOutAmount] = useState("0")
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [limitMktCapPct, setLimitMktCapPct] = useState(
    initialTradeType === OrderType.BUY ? "-10" : "100"
  )
  const [tradeType, setTradeType] = useState<OrderType>(initialTradeType)
  const [editingBuyValues, setEditingBuyValues] = useState<string[]>([])
  const [editingSellValues, setEditingSellValues] = useState<string[]>([])
  const [editingBuyIndex, setEditingBuyIndex] = useState<number | null>(null)
  const [editingSellIndex, setEditingSellIndex] = useState<number | null>(null)

  const [debouncedInputValue, isDebouncing] = useDebounce(inputValue, 500)

  const inputRef = useRef<HTMLInputElement>(null)
  // eslint-disable-next-line react-compiler/react-compiler
  usePreserveInputCaretPosition(inputRef.current, { delimiters: ["."] })

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const walletBalances = useWalletBalancesStore((s) => s.balances)

  const tradeMode = useSettingsStore((s) => s.tradeMode)
  const currentPreset = useSettingsStore(
    (s) => s.trading.presets[s.trading.selectedPreset][tradeType]
  )
  const instantTradingAmounts = useSettingsStore((s) => s.instantTrading)
  const { updateInstantTradingAmounts, setTradeMode } = useSettingsStore((s) => s.actions)

  const currentMktCap = useMemo(() => tokenInfo?.pool.market_cap ?? 0, [tokenInfo])
  const [limitMktCap, setLimitMktCap] = useState(Math.floor(currentMktCap).toString())

  const marketData = useMemo(() => getMarketData(tokenInfo?.pool.market), [tokenInfo])

  const { formatCurrency } = useCurrencyFormatter()
  const { runSimulation } = useSwapSimulation()
  const sendSwapTransactions = useSendTransactions()
  const validateTradeAmount = useValidateTradeAmount()

  const solPrice = useSolPrice(solanaApiBaseUrl)
  const { refetch: refetchUserLimitOrders } = useUserPendingLimitOrders()
  const { mutateAsync: executeLimitOrderMutation } =
    useExecuteLimitOrderMutation(executionApiBaseUrl)

  const isBuy = useMemo(() => tradeType === OrderType.BUY, [tradeType])

  const isMigrating = useMemo(() => {
    if (!tokenInfo) return false

    return (
      tokenInfo.metadata.curve_status === CurveStatus.GRADUATING &&
      tokenInfo.pool.curve_percent === 100 &&
      !tokenInfo.metadata.migrated_time
    )
  }, [tokenInfo])

  // TODO: check
  useEffect(() => {
    setTradeType(initialTradeType)
    setInputValue("")
    setLimitMktCapPct(initialTradeType === OrderType.BUY ? "-10" : "100")
  }, [initialTradeType])

  const { inAmountUSD, outSymbol, inAmountToken, inSymbol } = useMemo(() => {
    const inSymbol = isBuy ? "SOL" : tokenInfo?.metadata.symbol
    const outSymbol = isBuy ? tokenInfo?.metadata.symbol : "SOL"

    const tokenPrice = tokenInfo?.pool.price ?? 0

    if (!solPrice.data?.price) return { inAmountUSD: 0, outSymbol, inSymbol, inAmountToken: 0 }

    return {
      inAmountUSD: Number(inputValue) * (isBuy ? solPrice.data.price : tokenPrice),
      inSymbol,
      outSymbol,
      inAmountToken: isBuy ? 0 : (Number(inputValue) * solPrice.data.price) / tokenPrice,
    }
  }, [isBuy, tokenInfo?.metadata.symbol, tokenInfo?.pool.price, solPrice.data?.price, inputValue])

  const { aggregatedInTokenBalance, aggregatedInTokenBalanceInSol } = useMemo(() => {
    if (!tokenInfo) return { aggregatedInTokenBalance: 0, aggregatedInTokenBalanceInSol: 0 }

    const value = Object.entries(walletBalances)
      .filter(([wallet]) => activeWallets.includes(wallet))
      .reduce((acc, [_, entry]) => acc + Number(entry[tokenInfo.metadata.address]?.balance ?? 0), 0)

    return {
      aggregatedInTokenBalance: Number(value.toFixed(tokenInfo.metadata.decimals ?? 0)),
      aggregatedInTokenBalanceInSol: (value * tokenInfo.pool.price) / (solPrice.data?.price ?? 0),
    }
  }, [tokenInfo, walletBalances, solPrice.data?.price, activeWallets])

  useEffect(() => {
    if (!tokenInfo || !primaryWallet) return

    const runSimulationWrapper = async () => {
      if (!debouncedInputValue || isDebouncing) return

      let amount = debouncedInputValue

      if (!isBuy) {
        if (tradeMode === "percent") {
          const pct = Number(debouncedInputValue) / 100
          amount = (pct * Number(aggregatedInTokenBalance)).toString()
        } else {
          amount = (
            (Number(debouncedInputValue) * (solPrice.data?.price ?? 0)) /
            tokenInfo.pool.price
          ).toString()
        }
      }

      if (Number(amount) === 0) {
        clearInterval(interval)
        return
      }

      const solToken = {
        address: WSOL_ADDRESS,
        decimals: SOLANA_DECIMALS,
        denom: "SOL",
      }

      const targetToken = {
        address: tokenInfo.metadata.address,
        decimals: tokenInfo.metadata.decimals ?? 0,
        denom: tokenInfo.metadata.symbol,
      }

      const result = await runSimulation({
        amount,
        walletAddress: primaryWallet,
        slippage: Number(currentPreset.slippage),
        fromToken: isBuy ? solToken : targetToken,
        toToken: isBuy ? targetToken : solToken,
        onError: () => clearInterval(interval),
      })

      if (!result) return

      setOutAmount(result.toString())
    }

    void runSimulationWrapper()

    const interval = setInterval(() => {
      if (debouncedInputValue) {
        void runSimulationWrapper()
      }
    }, 5_000)

    return () => clearInterval(interval)
  }, [
    debouncedInputValue,
    primaryWallet,
    tokenInfo,
    isBuy,
    currentPreset,
    runSimulation,
    isDebouncing,
    tradeMode,
    aggregatedInTokenBalance,
    solPrice.data?.price,
  ])

  const onSwap = async () => {
    const tokenData = tokenInfo
      ? {
          address: tokenInfo.metadata.address,
          symbol: tokenInfo.metadata.symbol ?? "",
          decimals: tokenInfo.metadata.decimals,
          price: tokenInfo.pool.price,
          image: tokenInfo.metadata.image ?? "",
        }
      : undefined

    const res = validateTradeAmount({
      value: debouncedInputValue,
      tradeType,
      tradeMode: isBuy ? "fixed" : tradeMode,
      inTokenInfo: isBuy ? undefined : tokenData,
      outTokenInfo: isBuy ? tokenData : undefined,
      wallets: activeWallets,
    })

    if (!res.success) return

    let txSolAmount = Number(debouncedInputValue)

    if (!isBuy && tradeMode === "percent") {
      const pct = Number(debouncedInputValue) / 100

      const aggregatedInSol =
        (Number(aggregatedInTokenBalance) * (tokenInfo?.pool.price ?? 0)) /
        (solPrice.data?.price ?? 0)

      txSolAmount = pct * aggregatedInSol
    }

    await sendSwapTransactions({
      validArgs: res.validArgs,
      invalidWallets: res.invalidWallets,
      orderType: tradeType,
      txSolAmount: txSolAmount,
      inTokenInfo: isBuy ? undefined : tokenData,
      outTokenInfo: isBuy ? tokenData : undefined,
    })
  }

  const onLimitOrder = useCallback(async () => {
    const tokenData = tokenInfo
      ? {
          address: tokenInfo.metadata.address,
          symbol: tokenInfo.metadata.symbol ?? "",
          decimals: tokenInfo.metadata.decimals,
          price: tokenInfo.pool.price,
        }
      : undefined

    const res = validateTradeAmount({
      value: debouncedInputValue,
      tradeType,
      tradeMode: isBuy ? "fixed" : "percent",
      inTokenInfo: isBuy ? undefined : tokenData,
      outTokenInfo: isBuy ? tokenData : undefined,
      wallets: activeWallets,
    })

    if (!res.success) return

    if (!tokenInfo) return

    const promises = res.validArgs.map(async (swapArgs) => {
      const order = await executeLimitOrderMutation({
        swapArgs,
        targetPrice: computeTargetPrice(tokenInfo, currentMktCap, Number(limitMktCap)),
        startPrice: tokenInfo.pool.price,
        orderType: tradeType,
        tokenDecimals: tokenInfo.metadata.decimals!,
      })

      if ("error" in order) return

      toast.success("Limit order created")

      return order
    })

    const orders = await Promise.all(promises)

    await refetchUserLimitOrders()

    return orders.filter((order) => order !== undefined)
  }, [
    tokenInfo,
    validateTradeAmount,
    debouncedInputValue,
    tradeType,
    isBuy,
    activeWallets,
    refetchUserLimitOrders,
    executeLimitOrderMutation,
    currentMktCap,
    limitMktCap,
  ])

  const buttonLabel = useMemo(() => {
    if (isMigrating) return "Migrating"

    const action = isBuy ? "Buy" : "Sell"
    const symbol = tokenInfo?.metadata.symbol ?? ""

    if (filterTab === "Limit") {
      const mcNum = Number(limitMktCap || currentMktCap || 0)
      return `${action} ${symbol} @ ${formatCurrency(Math.max(0, mcNum), { abbreviate: true })} MC`
    }

    let value = Number(inputValue)

    if (!isBuy && tradeMode === "percent") {
      const pct = Number(inputValue) / 100

      value = Number((pct * aggregatedInTokenBalanceInSol).toFixed(SOLANA_DECIMALS))
    }

    return `${action} ${symbol} · ${formatAmount(value, { abbreviate: true, precision: 1 })} SOL`
  }, [
    aggregatedInTokenBalanceInSol,
    currentMktCap,
    filterTab,
    formatCurrency,
    inputValue,
    isBuy,
    isMigrating,
    limitMktCap,
    tokenInfo?.metadata.symbol,
    tradeMode,
  ])

  const handleEditStart = useCallback(() => {
    setIsEditing(true)
    setEditingBuyValues(instantTradingAmounts.buyAmounts.slice(0, 4))
    setEditingSellValues(
      tradeMode === "fixed"
        ? instantTradingAmounts.sellAmounts.slice(0, 4)
        : instantTradingAmounts.sellPercentages.slice(0, 4)
    )
  }, [instantTradingAmounts, tradeMode])

  const handleEditCancel = useCallback(() => {
    setIsEditing(false)
    setEditingBuyValues([])
    setEditingSellValues([])
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

  const handleEditSave = useCallback(() => {
    const newAmounts: InstantTradingAmounts = {
      buyAmounts: [...editingBuyValues, ...instantTradingAmounts.buyAmounts.slice(4)],
      sellAmounts:
        tradeMode === "fixed"
          ? [...editingSellValues, ...instantTradingAmounts.sellAmounts.slice(4)]
          : instantTradingAmounts.sellAmounts,
      sellPercentages:
        tradeMode === "percent"
          ? [...editingSellValues, ...instantTradingAmounts.sellPercentages.slice(4)]
          : instantTradingAmounts.sellPercentages,
    }

    updateInstantTradingAmounts(newAmounts)
    handleEditCancel()
  }, [
    editingBuyValues,
    editingSellValues,
    tradeMode,
    handleEditCancel,
    instantTradingAmounts,
    updateInstantTradingAmounts,
  ])

  const handleBuyValueChange = useCallback((index: number, value: string) => {
    setEditingBuyValues((prev) => {
      const newValues = [...prev]
      newValues[index] = parseInputValue(value)
      return newValues
    })
  }, [])

  const handleSellValueChange = useCallback(
    (index: number, value: string) => {
      setEditingSellValues((prev) => {
        const newValues = [...prev]
        newValues[index] =
          tradeMode === "percent"
            ? parseInputValue(Math.min(Number(value), 100).toString(), 2)
            : parseInputValue(value)
        return newValues
      })
    },
    [tradeMode]
  )

  const handleInputBlur = useCallback(() => {
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

  const switchTradeMode = useCallback(() => {
    setInputValue("")
    const newMode = tradeMode === "fixed" ? "percent" : "fixed"
    setTradeMode(newMode)

    setEditingSellValues(
      newMode === "fixed"
        ? instantTradingAmounts.sellAmounts.slice(0, 4)
        : instantTradingAmounts.sellPercentages.slice(0, 4)
    )
  }, [
    setTradeMode,
    tradeMode,
    instantTradingAmounts.sellAmounts,
    instantTradingAmounts.sellPercentages,
  ])

  return (
    <>
      <Separator />

      <div className="flex items-center justify-between border-b">
        <MainTab
          className="gap-1"
          role="buy-sell-form-type-tab"
          activeTab={filterTab}
          onChange={setFilterTab}
          tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <WalletSelectionDropdown />
      </div>

      <div className="">
        <div className="relative px-3 pt-2">
          {isMigrating && (
            <div className="bg-background/20 absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-md backdrop-blur-sm">
              <div className="flex min-h-0 flex-1 flex-col items-center gap-2">
                <Migrating marketData={marketData} />
                <p className="text-foreground-secondary text-center text-balance">
                  This pair is currently migrating. This may take up to 30 minutes.
                </p>
              </div>
            </div>
          )}

          <div className="bg-border/50 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <p className="text-foreground-secondary text-xs">
                {isBuy ? "Amount per wallet" : "Total Amount"}
              </p>

              {!isBuy && (
                <div className="text-foreground-tertiary flex items-center gap-1">
                  <Wallet className="size-3" />
                  <p className="text-xs">
                    {aggregatedInTokenBalance} {tokenInfo?.metadata.symbol}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Input
                ref={inputRef}
                type="text"
                inputMode="decimal"
                value={inputValue}
                disabled={!tokenInfo}
                placeholder="0.00"
                onChange={(e) => {
                  if (isBuy) {
                    setInputValue(parseInputValue(e.target.value, SOLANA_DECIMALS))
                  } else {
                    if (tradeMode === "percent") {
                      setInputValue(
                        parseInputValue(Math.min(Number(e.target.value), 100).toString(), 2)
                      )
                    } else {
                      let newValue = e.target.value

                      newValue = Math.min(
                        Number(e.target.value),
                        Number(aggregatedInTokenBalanceInSol)
                      ).toString()

                      setInputValue(parseInputValue(newValue, SOLANA_DECIMALS))
                    }
                  }
                }}
                className="w-full border-none hover:bg-transparent!"
                inputClassname="text-2xl text-foreground font-medium px-0"
              />

              <p className="text-foreground-secondary text-2xl font-medium">
                {!isBuy && tradeMode === "percent" ? (
                  "%"
                ) : (
                  <Image
                    src="/Solana.svg"
                    alt="SOL"
                    width={20}
                    height={20}
                    className="size-5 shrink-0"
                  />
                )}
              </p>
            </div>
          </div>

          <div className="text-foreground-tertiary mt-2 flex h-4 items-center justify-between truncate text-xs whitespace-nowrap">
            <p className="max-w-1/2 truncate">
              ≈{" "}
              {isBuy
                ? formatCurrency(inAmountUSD)
                : formatAmount(inAmountToken, { precision: 1 }) + " " + inSymbol}
            </p>

            <p className="max-w-1/2 truncate">
              ≈ {formatAmount(Number(outAmount), { precision: 4 })} {outSymbol}
            </p>
          </div>

          <div className="flex w-full gap-1.5 py-2">
            {isBuy
              ? (isEditing ? editingBuyValues : instantTradingAmounts.buyAmounts.slice(0, 4)).map(
                  (amountValue, key) => (
                    <div key={key} className="relative flex-1">
                      <ClickableInput
                        onInputClick={() => {
                          if (isEditing) {
                            setEditingBuyIndex(key)
                          } else {
                            setInputValue(amountValue)
                          }
                        }}
                        editMode={isEditing && editingBuyIndex === key}
                        type="text"
                        inputClassname={cn("text-center text-xs", {
                          "text-foreground cursor-pointer!": !isEditing,
                        })}
                        value={amountValue}
                        onChange={(e) => handleBuyValueChange(key, e.target.value)}
                        onBlur={handleInputBlur}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleInputBlur()
                          }
                        }}
                        className={cn(
                          "bg-border/50 hover:bg-border/80! h-7! rounded! px-0 text-center text-xs font-bold",
                          {
                            "border-foreground": isEditing,
                            "border-primary bg-primary/10":
                              inputValue === amountValue && !isEditing,
                          }
                        )}
                        autoFocus={isEditing && editingBuyIndex === key}
                      />
                    </div>
                  )
                )
              : (isEditing
                  ? editingSellValues
                  : tradeMode === "percent"
                    ? instantTradingAmounts.sellPercentages.slice(0, 4)
                    : instantTradingAmounts.sellAmounts.slice(0, 4)
                ).map((amountValue, key) => (
                  <div key={key} className="relative flex-1">
                    <ClickableInput
                      onInputClick={() => {
                        if (isEditing) {
                          setEditingSellIndex(key)
                        } else {
                          setInputValue(amountValue)
                        }
                      }}
                      editMode={isEditing && editingSellIndex === key}
                      type="text"
                      value={amountValue}
                      onChange={(e) => handleSellValueChange(key, e.target.value)}
                      onBlur={handleInputBlur}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleInputBlur()
                        }
                      }}
                      inputClassname={cn("text-center text-xs", {
                        "text-foreground cursor-pointer!": !isEditing,
                      })}
                      className={cn(
                        "bg-border/50 hover:bg-border/80! h-7! rounded! px-0 text-xs font-bold",
                        {
                          "border-foreground": isEditing,
                          "border-primary bg-primary/10": inputValue === amountValue && !isEditing,
                        }
                      )}
                      autoFocus={isEditing && editingSellIndex === key}
                    />
                  </div>
                ))}

            {!isBuy && (
              <Button
                variant="outline"
                className="bg-border/50 hover:bg-border/80! size-7! shrink-0"
                size="icon"
                onClick={switchTradeMode}
              >
                {tradeMode === "percent" ? (
                  "%"
                ) : (
                  <Image
                    src="/Solana.svg"
                    alt="SOL"
                    width={12}
                    height={12}
                    className="size-4 shrink-0"
                  />
                )}
              </Button>
            )}

            {isEditing ? (
              <Button
                variant="outline"
                className="bg-border/50 hover:bg-border/80! size-7! shrink-0"
                size="icon"
                onClick={handleEditSave}
              >
                <Check className="stroke-primary-green size-4" />
              </Button>
            ) : (
              <Button
                variant="outline"
                className="bg-border/50 hover:bg-border/80! size-7! shrink-0"
                size="icon"
                onClick={handleEditStart}
              >
                <Pen className="size-4" />
              </Button>
            )}
          </div>
        </div>

        {filterTab === "Limit" && (
          <div className="p-3">
            <p className="text-foreground-secondary text-xs">Market Cap</p>

            <div className="mt-2">
              <Input
                suffix="$"
                type="number"
                value={limitMktCap}
                placeholder={currentMktCap.toString()}
                onChange={(e) => {
                  const mktCap = Math.floor(
                    Number(e.target.value.replace(/[^0-9.]/g, ""))
                  ).toString()
                  setLimitMktCap(mktCap)
                }}
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="text-foreground-tertiary text-xs">{isBuy ? "-1%" : "+1%"}</span>

              <Slider
                className=""
                min={isBuy ? 1 : 1}
                max={isBuy ? 99 : 100}
                step={1}
                onValueChange={(e) => {
                  if (e[0] === undefined) return

                  const pctNum = isBuy ? -Number(e[0]) : Number(e[0])
                  const mktCapPct = pctNum.toString()
                  const mktCap = Math.floor(currentMktCap * (1 + pctNum / 100)).toString()

                  setLimitMktCapPct(mktCapPct)
                  setLimitMktCap(mktCap)
                }}
                value={[Math.abs(Number(limitMktCapPct)) || (isBuy ? 10 : 100)]}
              />

              <span className="text-foreground-tertiary text-xs">{isBuy ? "-99%" : "+100%"}</span>

              <div className="w-[164px]">
                <Input
                  type="number"
                  suffix="%"
                  value={
                    Number.isFinite(Number(limitMktCapPct)) ? limitMktCapPct : isBuy ? -10 : 100
                  }
                  onChange={(e) => {
                    const pct = Number(e.target.value)
                    let mCapPct = e.target.value

                    if (isBuy) {
                      mCapPct = pct < -99 ? "-99" : pct > -1 ? "-1" : e.target.value
                    } else {
                      mCapPct = pct < 1 ? "1" : pct > 100 ? "100" : e.target.value
                    }

                    const mCap = Math.floor(currentMktCap * (1 + Number(mCapPct) / 100))

                    setLimitMktCapPct(mCapPct)
                    setLimitMktCap(mCap < 0 ? "0" : mCap.toString())
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="px-3">
          <Button
            className={cn("w-full font-bold text-black transition-colors")}
            variant={isBuy ? "positive" : "destructive"}
            onClick={filterTab === "Market" ? onSwap : onLimitOrder}
            disabled={isMigrating}
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </>
  )
}

export default BuySellForm
