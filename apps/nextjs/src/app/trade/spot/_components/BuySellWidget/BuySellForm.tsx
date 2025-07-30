import React, { useEffect, useMemo, useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import _ from "lodash"
import { ChevronsRight, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"
import { useGetTokenStats } from "@shotgun/hooks/trade"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import CurveIndicator from "~/app/trenches/_components/CurveIndicator"
import { GRADUATED_COLORS } from "~/app/trenches/_components/TokenRow"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator, UnderlineTab } from "~/components/ui"

import { marketColorMap, marketImageMap } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS, WSOL_ADDRESS } from "~/constants/solana"
import useTxClient from "~/context/TransactionsClientProvider"
import useSpotTradingStore from "../../useSpotTradingStore"
import { useWalletDataClient } from "../useWalletData"
import WalletSelectionDropdown from "../WalletSelectionDropdown"
import { validateWallets } from "./transactions"
import { parseInputValue } from "./utils"

export const MIN_SOL_BUY_AMOUNT = 100000 / 10 ** 9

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

const BuySellForm = ({ initialTradeType }: Props) => {
  const [amount, setAmount] = useState<string>("")
  const [outAmount, setOutAmount] = useState<string>("0")
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<"buy" | "sell">(initialTradeType)
  const [isValidSwap, setIsValidSwap] = useState<string | null>("Enter an amount")

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)

  const debouncedInAmount = useDebounce(amount, 500)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const currentPreset = useMemo(
    () => presets[activePreset][tradeType],
    [presets, activePreset, tradeType]
  )

  const { formatCurrency } = useCurrencyFormatter()

  const batchSwapMutation = useBatchSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  const { sendTx } = useTxClient()

  const { walletBalances } = useWalletDataClient()

  const { data: tokenStats } = useGetTokenStats(solanaApiBaseUrl, {
    token: tokenInfo?.metadata.address ?? "",
    timeframe: "24h",
  })

  const watchlist = useSpotTradingStore((s) => s.watchlist)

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

  const { inAmountUSD, outSymbol, inSymbol } = useMemo(() => {
    const solPrice = watchlist[WSOL_ADDRESS]?.price

    if (!solPrice) return { inAmountUSD: 0, outSymbol: "SOL" }

    const inputAmount = Number(amount) || 0
    const tokenPrice = tokenInfo?.pool.price ?? 0

    return {
      inAmountUSD: inputAmount * (tradeType === "buy" ? solPrice : tokenPrice),
      outSymbol: tradeType === "buy" ? tokenInfo?.metadata.symbol : "SOL",
      inSymbol: tradeType === "buy" ? "SOL" : tokenInfo?.metadata.symbol,
    }
  }, [tradeType, amount, tokenInfo, watchlist])

  const inTokenBalance = useMemo(() => {
    if (!tokenInfo) return 0

    let value = 0

    Object.entries(walletBalances ?? {})
      .filter(([wallet]) => activeWallets.includes(wallet))
      .forEach(([_, entry]) => {
        const walletBalance = Number(entry[tokenInfo.metadata.address]?.balance ?? 0)

        value = Math.max(value, walletBalance)
      })

    return value
  }, [walletBalances, tokenInfo, activeWallets])

  useEffect(() => {
    function validateSwap() {
      if (!tokenInfo) {
        setIsValidSwap("Token not found")
        return null
      }

      if (!Number(amount)) {
        setIsValidSwap("Enter an amount")
        setOutAmount("0")
        return null
      }

      if (Number(amount) < MIN_SOL_BUY_AMOUNT) {
        toast.info(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }
      // const solPrice = watchlist?.[WSOL_ADDRESS]?.price
      // if (solPrice ) {
      //   const inTokenPrice = tradeType === "buy" ? solPrice : token.pool.price
      //   const outTokenPrice = tradeType === "buy" ? token.pool.price : solPrice

      //   const inAmountUSD = Number(amount) * inTokenPrice
      //   const calculatedOutAmount = inAmountUSD / outTokenPrice

      //   setOutAmount(calculatedOutAmount)
      // }

      invalidWallets.current = []

      const buy = tradeType === "buy"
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

        const inTokenBalance = walletBalance[buy ? SOL_ADDRESS : tokenInfo.metadata.address]

        if (!inTokenBalance || !Number(inTokenBalance.balance)) {
          invalid.push({
            address: wallet,
            error: `No ${buy ? "SOL" : tokenInfo.metadata.symbol} in wallet`,
          })
          continue
        }

        noBalances = false

        if (Number(inTokenBalance.balance) < Number(amount)) {
          console.log("insufficient balance", wallet)
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      const tokenSymbol = buy ? "SOL" : tokenInfo.metadata.symbol

      setIsValidSwap(
        noBalances
          ? `No ${tokenSymbol} Balance`
          : insufficientBalance
            ? `Insufficient ${tokenSymbol} Balance`
            : ""
      )

      if (valid.length <= 0) {
        validArgs.current = null
        invalidWallets.current = []
        return null
      }

      let args = {
        amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** 9)),
        from_token: WSOL_ADDRESS,
        to_token: tokenInfo.metadata.address,
        preset: currentPreset,
      }

      if (!buy) {
        if (!tokenInfo.metadata.decimals) {
          toast.error("No token decimals found for this token")
          return
        }

        args = {
          amountWithDecimals: BigInt(
            Math.floor(Number(amount) * 10 ** tokenInfo.metadata.decimals)
          ),
          from_token: tokenInfo.metadata.address,
          to_token: WSOL_ADDRESS,
          preset: currentPreset,
        }
      }

      const validatedArgs = valid.map((wallet) => ({
        ...args,
        wallet_address: wallet,
        useWSol: null,
      }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    }

    validateSwap()
  }, [amount, tokenInfo, tradeType, currentPreset, activeWallets, walletBalances])

  useEffect(() => {
    if (!tokenInfo || !primaryWallet) return

    if (!debouncedInAmount) {
      setOutAmount("0")
      return
    }

    const runSimulation = async () => {
      if (!debouncedInAmount) return

      const buy = tradeType === "buy"

      if (!tokenInfo.metadata.decimals) {
        toast.error("No token decimals found for this token")
        return
      }

      // if (Number(debouncedInAmount) === 0) {
      //   if (outAmount !== "0") {
      //     setOutAmount("0")
      //   }
      //   return
      // }

      const restArgs = buy
        ? {
            from_token: WSOL_ADDRESS,
            to_token: tokenInfo.metadata.address,
            amountWithDecimals: BigInt(Math.floor(Number(debouncedInAmount) * 10 ** 9)),
          }
        : {
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            amountWithDecimals: BigInt(
              Math.floor(Number(debouncedInAmount) * 10 ** tokenInfo.metadata.decimals)
            ),
          }

      try {
        const res = await simulateSwapMutation({
          wallet_address: primaryWallet,
          slippage: Number(currentPreset.slippage),
          ...restArgs,
        })

        if ("error" in res) {
          if (res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP") {
            setIsValidSwap("Low SOL amount for swap")
            return
          }

          setIsValidSwap(res.error)
          return
        }

        const decimals = buy ? tokenInfo.metadata.decimals : 9
        const newAmount = res.amount_out / 10 ** decimals

        setOutAmount(newAmount.toString())

        if (isValidSwap === "Route not available") {
          setIsValidSwap("")
        }
      } catch (error) {
        console.log("Error:", error)
        setIsValidSwap("Route not available")
      }
    }

    void runSimulation()

    const interval = setInterval(() => {
      if (debouncedInAmount) {
        void runSimulation()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [
    debouncedInAmount,
    primaryWallet,
    tokenInfo,
    tradeType,
    currentPreset,
    simulateSwapMutation,
    isValidSwap,
  ])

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
      amount,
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

      res
        .filter((entry) => entry.hash !== null)
        .forEach(({ hash, wallet_address }) => {
          sendTx({
            type: tradeType,
            hash: hash ?? "",
            wallet_address,
            inToken: {
              decimals: buy ? 9 : (tokenDecimals ?? 0),
              symbol: buy ? "SOL" : (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address),
            },
            outToken: {
              decimals: buy ? (tokenDecimals ?? 0) : 9,
              symbol: buy ? (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address) : "SOL",
            },
          })
        })
    } catch (error) {
      console.log("Error: batch swap", error)
    }
  }

  return (
    <>
      <Separator />

      <div className="flex items-center justify-between border-b">
        <UnderlineTab
          disabled
          activeTab={filterTab}
          onChange={setFilterTab}
          tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <WalletSelectionDropdown />
      </div>

      <div className="">
        <div className="relative px-3 pt-2">
          {isMigrating && tokenInfo && (
            <div className="bg-background/10 absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-md backdrop-blur-sm">
              <div className="flex min-h-0 flex-1 flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Image
                      alt=""
                      src={marketImageMap[tokenInfo.pool.market]}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                    <CurveIndicator
                      colors={marketColorMap[tokenInfo.pool.market]}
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

                  <div className="relative">
                    <CurveIndicator colors={GRADUATED_COLORS} percent={100} size={16} />

                    <Image
                      alt=""
                      src={marketImageMap[tokenInfo.pool.market]}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                  </div>
                </div>
                <p className="text-muted-foreground text-center text-balance">
                  This pair is currently migrating. This may take up to 30 minutes. In the meantime,
                  you can still place limit orders, and buy or sell on migration!
                </p>
              </div>
            </div>
          )}
          <div className="border-input bg-card flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-xs">Amount</p>
              {tradeType === "sell" && (
                <div className="flex items-center gap-1">
                  <Wallet className="stroke-muted-foreground size-3" />
                  <p className="text-muted-foreground text-xs">
                    {inTokenBalance} {tokenInfo?.metadata.symbol}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*[.,]?[0-9]*"
                value={amount}
                disabled={!tokenInfo}
                placeholder="0.00"
                onChange={(e) => {
                  setAmount(
                    parseInputValue(
                      e.target.value,
                      tradeType === "buy" ? 9 : (tokenInfo?.metadata.decimals ?? 0)
                    )
                  )
                }}
                className="w-full border-none hover:bg-transparent!"
                inputClassname="text-2xl text-foreground font-medium px-0"
              />

              <p>{inSymbol}</p>
            </div>

            <div className="flex items-center justify-between opacity-50">
              <p className="text-muted-foreground text-xs">{formatCurrency(inAmountUSD)}</p>

              <p className="text-muted-foreground text-xs">
                ≈ {formatAmount(Number(outAmount), { precision: 4 })} {outSymbol}
              </p>
            </div>
          </div>

          <p className="text-muted-foreground mt-2 text-xs">
            1 {tokenInfo?.metadata.symbol} ≈{" "}
            {formatCurrency(tokenInfo?.pool.price ?? 0, { precision: 2 })} (
            <Cell value={tokenStats?.price_change["24h"]} percentage />)
          </p>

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
                    onClick={() => setAmount(amountValue)}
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
                        (Number(percentageValue) / 100) * Number(inTokenBalance)
                      setAmount(
                        isNaN(calculatedAmount)
                          ? "0"
                          : calculatedAmount.toFixed(tokenInfo?.metadata.decimals ?? 0)
                      )
                    }}
                    variant="outline"
                  >
                    {percentageValue}%
                  </Button>
                ))}
          </div>
        </div>
        <div className="px-3">
          <Button
            className={cn("w-full text-black transition-colors")}
            variant={tradeType === "sell" ? "destructive" : "default"}
            onClick={onSwap}
            disabled={!!isValidSwap || isMigrating}
          >
            {isValidSwap ||
              (tradeType === "sell"
                ? "Sell " + tokenInfo?.metadata.symbol
                : "Buy " + tokenInfo?.metadata.symbol)}
          </Button>
        </div>
      </div>
    </>
  )
}

export default BuySellForm
