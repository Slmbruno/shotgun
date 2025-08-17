import React, { useEffect, useMemo, useRef, useState } from "react"
import { usePreserveInputCaretPosition } from "@react-awesome/use-preserve-input-caret-position"
import { useMutation } from "@tanstack/react-query"
import _ from "lodash"
import { ChevronsRight, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { useSolPrice } from "~/app/swap/_components/Swap"
import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import CurveIndicator from "~/app/trenches/_components/CurveIndicator"
import MainTab from "~/components/MainTab"
import { Button, Image, Input, Separator } from "~/components/ui"

import { Market, MarketInfo, marketInfoMap } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { SOL_ADDRESS, WSOL_ADDRESS } from "~/constants/solana"
import useTxClient from "~/context/TransactionsClientProvider"
import useSpotTradingStore from "../../useSpotTradingStore"
import { useWalletDataClient } from "../useWalletData"
import WalletSelectionDropdown from "../WalletSelectionDropdown"
import { validateWallets } from "./transactions"
import { parseInputValue } from "./utils"

export const MIN_SOL_BUY_AMOUNT = 0.0001

const filterTabs = ["Market", "Limit", "Adv."] as const
type FilterTab = (typeof filterTabs)[number]

const SOL_BUY_AMOUNTS = ["0.25", "0.5", "1", "2", "5", "10"]
const SELL_PERCENTAGES = ["10", "25", "50", "100"]

export const useBatchSwapMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<{ hash: string | null; wallet_address: string }[], Error, SwapArgs[]>({
    mutationFn: async (args) => {
      const promises = args.map((arg) =>
        executeSwap(arg, {
          baseUrl: executionApiBaseUrl,
          authToken: authToken ?? "",
          antiMEV: arg.preset.antiMEV,
          bribe: arg.preset.bribe,
          slippage: arg.preset.slippage,
          prioFee: arg.preset.prioFee,
          autoFee: arg.preset.autoFee,
          maxFee: arg.preset.maxFee,
        })
      )

      return Promise.all(promises)
    },
  })
}

type Props = {
  initialTradeType: "buy" | "sell"
}

export const getMarketData = (market: Market | undefined): MarketInfo => {
  if (!market) {
    return marketInfoMap[Market.UNKNOWN]
  }

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (!marketInfoMap[market]) {
    return marketInfoMap[Market.UNKNOWN]
  }

  return marketInfoMap[market]
}

const BuySellForm = ({ initialTradeType }: Props) => {
  const [buyAmount, setBuyAmount] = useState<string>("")
  const [sellAmount, setSellAmount] = useState<string>("")
  const [sellPercentage, setSellPercentage] = useState<string>("")
  const [outAmount, setOutAmount] = useState<string>("0")
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<"buy" | "sell">(initialTradeType)
  const [isInputValid, setIsInputValid] = useState<string | null>("Enter an amount")
  const [isSimulationValid, setIsSimulationValid] = useState<string | null>("Enter an amount")

  const [debouncedBuyAmount, isDebouncing] = useDebounce(buyAmount, 500)

  const inputRef = useRef<HTMLInputElement>(null)
  usePreserveInputCaretPosition(inputRef.current, { delimiters: ["."] })

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])

  const currentPreset = useMemo(
    () => presets[activePreset][tradeType],
    [presets, activePreset, tradeType]
  )

  const marketData = useMemo(() => getMarketData(tokenInfo?.pool.market), [tokenInfo])

  const { formatCurrency } = useCurrencyFormatter()

  const batchSwapMutation = useBatchSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  const { sendTx } = useTxClient()

  const { walletBalances } = useWalletDataClient()

  // const { data: tokenStats } = useGetTokenStats(solanaApiBaseUrl, {
  //   token: tokenInfo?.metadata.address ?? "",
  //   timeframe: "24h",
  // })

  const isMigrating = useMemo(() => {
    if (!tokenInfo) return false

    return (
      tokenInfo.metadata.curve_status === CurveStatus.GRADUATING &&
      tokenInfo.pool.curve_percent === 100
    )
  }, [tokenInfo])

  // TODO: check
  useEffect(() => {
    setTradeType(initialTradeType)
  }, [initialTradeType])

  const solPrice = useSolPrice()

  const { inAmountUSD, outSymbol, inSymbol, inAmountSOL } = useMemo(() => {
    const inSymbol = tradeType === "buy" ? "SOL" : tokenInfo?.metadata.symbol
    const outSymbol = tradeType === "buy" ? tokenInfo?.metadata.symbol : "SOL"

    const tokenPrice = tokenInfo?.pool.price ?? 0

    if (!solPrice.data?.price) return { inAmountUSD: 0, outSymbol, inSymbol, inAmountSOL: 0 }

    const inputAmount = tradeType === "buy" ? Number(buyAmount) || 0 : Number(sellAmount) || 0

    return {
      inAmountUSD: inputAmount * (tradeType === "buy" ? solPrice.data.price : tokenPrice),
      outSymbol,
      inSymbol,
      inAmountSOL: tradeType === "buy" ? 0 : (inputAmount * tokenPrice) / solPrice.data.price,
    }
  }, [
    tradeType,
    tokenInfo?.metadata.symbol,
    tokenInfo?.pool.price,
    solPrice.data?.price,
    buyAmount,
    sellAmount,
  ])

  const aggregatedInTokenBalance = useMemo(() => {
    if (!tokenInfo) return 0

    let value = 0

    Object.entries(walletBalances ?? {})
      .filter(([wallet]) => activeWallets.includes(wallet))
      .forEach(([_, entry]) => {
        const walletBalance = Number(entry[tokenInfo.metadata.address]?.balance ?? 0)

        value += walletBalance
      })

    return value.toFixed(tokenInfo.metadata.decimals ?? 0)
  }, [tokenInfo, walletBalances, activeWallets])

  useEffect(() => {
    const validateSellAmount = () => {
      if (tradeType === "buy") return

      if (!tokenInfo) {
        setIsInputValid("Token not found")
        return null
      }

      if (!Number(sellAmount)) {
        setIsInputValid("Enter an amount")
        setOutAmount("0")
        return null
      }

      if (Number(inAmountSOL) < MIN_SOL_BUY_AMOUNT) {
        toast.info(`Minimum sell amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }

      invalidWallets.current = []

      let noBalances = true

      const invalid: { address: string; error: string }[] = []
      const valid: { wallet: string; amount: number }[] = []

      if (sellPercentage) {
        for (const wallet of activeWallets) {
          const walletBalance = walletBalances?.[wallet]

          if (!walletBalance) throw new Error("wallet not found")

          const inTokenBalance = walletBalance[tokenInfo.metadata.address]

          if (!inTokenBalance || !Number(inTokenBalance.balance)) {
            invalid.push({ address: wallet, error: `No ${tokenInfo.metadata.symbol} in wallet` })

            continue
          }

          noBalances = false

          const sellAmount = (Number(sellPercentage) / 100) * Number(inTokenBalance.balance)

          valid.push({ wallet, amount: sellAmount })
        }

        const tokenSymbol = tokenInfo.metadata.symbol

        setIsInputValid(noBalances ? `No ${tokenSymbol} Balance` : "")

        if (valid.length <= 0) {
          validArgs.current = null
          invalidWallets.current = []
          return null
        }

        const tokenDecimals = tokenInfo.metadata.decimals ?? 0

        if (!tokenDecimals) {
          toast.error("No token decimals found for this token")
          return
        }

        // TODO : improve this
        const validatedArgs = valid.map(({ wallet, amount }) => {
          return {
            amountWithDecimals: BigInt(
              Math.floor(amount * 10 ** (tokenInfo.metadata.decimals ?? 0))
            ),
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            preset: currentPreset,
            wallet_address: wallet,
            useWSol: null,
          }
        })

        console.log("validatedArgs", validatedArgs)
        invalidWallets.current = invalid
        validArgs.current = validatedArgs
      } else {
        for (const wallet of activeWallets) {
          const walletBalance = walletBalances?.[wallet]

          if (!walletBalance) throw new Error("wallet not found")

          const inTokenBalance = walletBalance[tokenInfo.metadata.address]

          if (!inTokenBalance || !Number(inTokenBalance.balance)) {
            invalid.push({
              address: wallet,
              error: `No ${tokenInfo.metadata.symbol} in wallet`,
            })
            continue
          }

          noBalances = false

          valid.push({ wallet, amount: Number(inTokenBalance.balance) })
        }

        const tokenSymbol = tokenInfo.metadata.symbol

        setIsInputValid(noBalances ? `No ${tokenSymbol} Balance` : "")

        if (valid.length <= 0) {
          validArgs.current = null
          invalidWallets.current = []
          return null
        }

        const tokenDecimals = tokenInfo.metadata.decimals ?? 0

        if (!tokenDecimals) {
          toast.error("No token decimals found for this token")
          return
        }

        let validWalletsSellAmountMap: { wallet: string; amount: number; sellAmount: number }[] = []

        // Recursive function to split sell amount between wallets
        const splitSellAmount = (
          wallets: { wallet: string; amount: number }[],
          remainingAmount: number
        ): { wallet: string; amount: number; sellAmount: number }[] => {
          console.log("wallets", wallets)
          console.log("remainingAmount", remainingAmount)
          if (wallets.length === 0 || remainingAmount <= 0) {
            return []
          }

          // Try to split equally among all wallets
          const equalSplit = remainingAmount / wallets.length
          const allWalletsHaveEnoughBalance = wallets.every(({ amount }) => amount >= equalSplit)

          if (allWalletsHaveEnoughBalance) {
            return wallets.map(({ wallet, amount }) => ({ wallet, amount, sellAmount: equalSplit }))
          }

          // Find wallet with lowest balance
          const lowestBalanceWallet = wallets.reduce((min, { amount }) =>
            amount < min.amount ? { wallet: min.wallet, amount } : min
          )

          const cappedResult = [{ ...lowestBalanceWallet, sellAmount: lowestBalanceWallet.amount }]

          // Recursively split the remaining amount
          const remainingResults = splitSellAmount(
            wallets.filter((w) => w.wallet !== lowestBalanceWallet.wallet),
            remainingAmount - lowestBalanceWallet.amount
          )

          return [...cappedResult, ...remainingResults]
        }

        validWalletsSellAmountMap = splitSellAmount(valid, Number(sellAmount))

        console.log("validWalletsSellAmountMap", validWalletsSellAmountMap)
        const validatedArgs = validWalletsSellAmountMap.map(({ wallet, sellAmount }) => ({
          amountWithDecimals: BigInt(Math.floor(sellAmount * 10 ** tokenDecimals)),
          from_token: tokenInfo.metadata.address,
          to_token: WSOL_ADDRESS,
          preset: currentPreset,
          wallet_address: wallet,
          useWSol: null,
        }))

        invalidWallets.current = invalid
        validArgs.current = validatedArgs
      }
    }

    validateSellAmount()
  }, [
    activeWallets,
    buyAmount,
    currentPreset,
    inAmountSOL,
    sellAmount,
    sellPercentage,
    tokenInfo,
    tradeType,
    walletBalances,
  ])

  useEffect(() => {
    const validateBuyAmount = () => {
      if (tradeType === "sell") return

      if (!tokenInfo) {
        setIsInputValid("Token not found")
        return null
      }

      if (!Number(buyAmount)) {
        setIsInputValid("Enter an amount")
        setOutAmount("0")
        return null
      }

      if (Number(buyAmount) < MIN_SOL_BUY_AMOUNT) {
        setIsInputValid(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }

      invalidWallets.current = []

      let noBalances = true
      let insufficientBalance = true

      const valid: string[] = []
      const invalid: { address: string; error: string }[] = []

      for (const wallet of activeWallets) {
        const walletBalance = walletBalances?.[wallet]

        if (!walletBalance) {
          console.log("wallet not found", wallet)

          console.log("walletBalances", walletBalances)
          console.log("walletBalance", walletBalance)
          throw new Error("wallet not found")
        }

        const inTokenBalance = walletBalance[SOL_ADDRESS]

        if (!inTokenBalance || !Number(inTokenBalance.balance)) {
          invalid.push({ address: wallet, error: `No SOL in wallet` })
          continue
        }

        noBalances = false

        if (Number(inTokenBalance.balance) < Number(buyAmount)) {
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      setIsInputValid(
        noBalances ? `No SOL Balance` : insufficientBalance ? `Insufficient SOL Balance` : ""
      )

      if (valid.length <= 0) {
        validArgs.current = null
        invalidWallets.current = []
        return null
      }

      const validatedArgs = valid.map((wallet) => ({
        amountWithDecimals: BigInt(Math.floor(Number(buyAmount) * 10 ** 9)),
        from_token: WSOL_ADDRESS,
        to_token: tokenInfo.metadata.address,
        preset: currentPreset,
        wallet_address: wallet,
        useWSol: null,
      }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    }

    validateBuyAmount()
  }, [activeWallets, buyAmount, currentPreset, tokenInfo, tradeType, walletBalances])

  useEffect(() => {
    if (!tokenInfo || !primaryWallet || isInputValid !== "" || isDebouncing) return

    if (!debouncedBuyAmount) {
      setOutAmount("0")
      return
    }

    const runSimulation = async () => {
      if (!debouncedBuyAmount) return

      const buy = tradeType === "buy"

      if (!tokenInfo.metadata.decimals) {
        toast.error("No token decimals found for this token")
        return
      }

      if (Number(debouncedBuyAmount) === 0) {
        setOutAmount("0")
        return
      }

      // //TODO : percentage
      // if (Number(debouncedBuyAmount) < MIN_SOL_BUY_AMOUNT) {
      //   setIsSimulationValid(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
      //   return
      // }

      const restArgs = buy
        ? {
            from_token: WSOL_ADDRESS,
            to_token: tokenInfo.metadata.address,
            amountWithDecimals: BigInt(Math.floor(Number(debouncedBuyAmount) * 10 ** 9)),
          }
        : {
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            amountWithDecimals: BigInt(
              Math.floor(Number(debouncedBuyAmount) * 10 ** tokenInfo.metadata.decimals)
            ),
          }

      try {
        const res = await simulateSwapMutation({
          wallet_address: primaryWallet,
          slippage: Number(currentPreset.slippage),
          ...restArgs,
        })

        if ("error" in res) {
          if (
            res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP" ||
            res.error_type === "LowSolAmountForSwapException"
          ) {
            setIsSimulationValid("Low SOL amount for Swap")
            clearInterval(interval)
            return
          }
          clearInterval(interval)
          setIsSimulationValid(res.error)
          return
        }

        const decimals = buy ? tokenInfo.metadata.decimals : 9
        const newAmount = res.amount_out / 10 ** decimals

        setOutAmount(newAmount.toString())

        setIsSimulationValid("")
      } catch (error) {
        console.log("Error:", error)
        setIsSimulationValid("SimulationError")
      }
    }

    void runSimulation()

    const interval = setInterval(() => {
      if (debouncedBuyAmount) {
        void runSimulation()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [
    debouncedBuyAmount,
    primaryWallet,
    tokenInfo,
    tradeType,
    currentPreset,
    simulateSwapMutation,
    isInputValid,
    isDebouncing,
  ])

  useEffect(() => {
    if (tradeType === "sell" && sellPercentage) {
      setSellAmount(
        parseInputValue(
          ((Number(sellPercentage) / 100) * Number(aggregatedInTokenBalance)).toString(),
          tokenInfo?.metadata.decimals ?? 0
        )
      )
    }
  }, [sellPercentage, aggregatedInTokenBalance, tradeType, tokenInfo?.metadata.decimals])

  useEffect(() => {
    console.log("[RUN SIMULATION] : outAmount")
  }, [outAmount])

  const onSwap = async () => {
    if (!validArgs.current || !tokenInfo) {
      console.log("no valid args or token", validArgs.current, tokenInfo)
      return
    }

    const buy = tradeType === "buy"
    const tokenDecimals = tokenInfo.metadata.decimals

    const { valid, invalid } = validateWallets({
      swapArgs: validArgs.current,
      walletBalances: walletBalances ?? {},
      amount: buy ? buyAmount : sellAmount,
      inDecimals: buy ? 9 : tokenDecimals,
      outDecimals: buy ? tokenDecimals : 9,
      currentPreset,
      isBuy: tradeType === "buy",
    })

    const allInvalidWallets = [...invalidWallets.current, ...invalid]

    if (allInvalidWallets.length) {
      txSendFailedToaster(allInvalidWallets)
    }
    console.log("allInvalidWallets", allInvalidWallets)
    console.log("valid", valid)
    console.log("invalid", invalid)
    if (!valid.length) return

    try {
      const res = await batchSwapMutation.mutateAsync(valid)

      for (const entry of res) {
        if (entry.hash === null) continue

        sendTx({
          type: tradeType,
          hash: entry.hash,
          wallet_address: entry.wallet_address,
          inToken: {
            address: buy ? WSOL_ADDRESS : tokenInfo.metadata.address,
            decimals: buy ? 9 : (tokenDecimals ?? 0),
            symbol: buy ? "SOL" : (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address),
          },
          outToken: {
            decimals: buy ? (tokenDecimals ?? 0) : 9,
            symbol: buy ? (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address) : "SOL",
          },
        })
      }
    } catch (error) {
      console.log("Error: batch swap", error)
    }
  }

  const submitButton = useMemo(() => {
    if (isMigrating) {
      return { label: "Migrating", disabled: true }
    }

    if (isInputValid !== "") {
      return { label: isInputValid, disabled: true }
    }

    if (tradeType === "sell") {
      return { label: "Sell " + tokenInfo?.metadata.symbol, disabled: false }
    }

    if (isSimulationValid !== "") {
      return { label: isSimulationValid, disabled: true }
    }

    return { label: "Buy " + tokenInfo?.metadata.symbol, disabled: false }
  }, [isMigrating, isInputValid, isSimulationValid, tradeType, tokenInfo?.metadata.symbol])

  return (
    <>
      <Separator />

      <div className="flex items-center justify-between border-b">
        <MainTab
          disabled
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
          {isMigrating && tokenInfo && (
            <div className="bg-background/20 absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-md backdrop-blur-sm">
              <div className="flex min-h-0 flex-1 flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Image
                      alt=""
                      src={marketData.image}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                    <CurveIndicator
                      colors={marketData.color}
                      percent={100}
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

                  <Image
                    alt=""
                    src={marketData.image}
                    className="absolute-center size-4 shrink-0 rounded-full border-2"
                  />
                </div>
                <p className="text-foreground-tertiary text-center text-balance">
                  This pair is currently migrating. This may take up to 30 minutes. In the meantime,
                  you can still place limit orders, and buy or sell on migration!
                </p>
              </div>
            </div>
          )}

          <div className="bg-border/50 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <p className="text-foreground-secondary text-xs">
                {tradeType === "buy" ? "Amount per wallet" : "Total Amount"}
              </p>
              {tradeType === "sell" && (
                <div className="flex items-center gap-1">
                  <Wallet className="stroke-foreground-tertiary size-3" />
                  <p
                    className="text-foreground-tertiary hover:text-foreground text-xs hover:cursor-pointer hover:underline"
                    onClick={() => setSellAmount(aggregatedInTokenBalance.toString())}
                  >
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
                value={tradeType === "buy" ? buyAmount : sellAmount}
                disabled={!tokenInfo}
                placeholder="0.00"
                onChange={(e) => {
                  let newValue = e.target.value

                  if (tradeType === "buy") {
                    // if (Number(newValue) > Number(aggregatedInTokenBalance)) {
                    //   newValue = aggregatedInTokenBalance.toString()
                    // }

                    setBuyAmount(parseInputValue(newValue, 9))
                  } else {
                    if (sellPercentage) {
                      setSellPercentage("")
                    }

                    if (Number(newValue) > Number(aggregatedInTokenBalance)) {
                      newValue = aggregatedInTokenBalance.toString()
                    }

                    setSellAmount(parseInputValue(newValue, tokenInfo?.metadata.decimals ?? 0))
                  }
                }}
                className="w-full border-none hover:bg-transparent!"
                inputClassname="text-2xl text-foreground font-medium px-0"
              />

              <p>{inSymbol}</p>
            </div>
          </div>

          <div className="text-foreground-tertiary mt-2 flex h-4 items-center justify-between truncate text-xs whitespace-nowrap">
            {tradeType === "buy" ? (
              <>
                <p className="max-w-1/2 truncate">{formatCurrency(inAmountUSD)}</p>
                <p className="max-w-1/2 truncate">
                  ≈ {formatAmount(Number(outAmount), { precision: 4 })} {outSymbol}
                </p>
              </>
            ) : (
              <p>≈ {formatAmount(Number(inAmountSOL), { precision: 4 })} SOL</p>
            )}
          </div>

          {/* <p className="text-foreground-tertiary mt-2 truncate text-xs whitespace-nowrap">
            1 {tokenInfo?.metadata.symbol} ≈{" "}
            <span>{formatCurrency(tokenInfo?.pool.price ?? 0, { precision: 2 })}</span>{" "}
            <span
              className={cn({
                "text-positive":
                  tokenStats?.price_change["24h"] && tokenStats.price_change["24h"] > 0,
                "text-destructive":
                  tokenStats?.price_change["24h"] && tokenStats.price_change["24h"] < 0,
                "text-foreground-tertiary":
                  !tokenStats?.price_change["24h"] || tokenStats.price_change["24h"] === 0,
              })}
            >
              (<Cell value={tokenStats?.price_change["24h"]} percentage />)
            </span>
          </p> */}

          <div
            className={cn("mb-8 grid h-[94px] gap-1.5 py-2", {
              "grid-cols-3": tradeType === "buy",
              "grid-cols-4": tradeType === "sell",
            })}
          >
            {tradeType === "buy"
              ? SOL_BUY_AMOUNTS.map((amountValue) => (
                  <Button
                    key={amountValue}
                    variant="outline"
                    onClick={() => setBuyAmount(amountValue)}
                    className={cn({
                      "border-primary bg-primary/10": buyAmount === amountValue,
                    })}
                  >
                    <Image
                      src="/Solana.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="size-4 shrink-0 rounded-full border"
                    />
                    {amountValue}
                  </Button>
                ))
              : SELL_PERCENTAGES.map((percentageValue) => (
                  <Button
                    key={percentageValue}
                    onClick={() => {
                      const calculatedAmount =
                        (Number(percentageValue) / 100) * Number(aggregatedInTokenBalance)

                      setSellPercentage(percentageValue)
                      setSellAmount(
                        isNaN(calculatedAmount)
                          ? "0"
                          : calculatedAmount.toFixed(tokenInfo?.metadata.decimals ?? 0)
                      )
                    }}
                    variant="outline"
                    className={cn({
                      "border-primary bg-primary/10": sellPercentage === percentageValue,
                    })}
                  >
                    {percentageValue}%
                  </Button>
                ))}
          </div>
        </div>
        <div className="px-3">
          <Button
            className={cn("w-full text-black transition-colors")}
            variant={tradeType === "sell" ? "destructive" : "positive"}
            onClick={onSwap}
            disabled={submitButton.disabled}
          >
            {submitButton.label}
          </Button>
        </div>
      </div>
    </>
  )
}

export default BuySellForm
