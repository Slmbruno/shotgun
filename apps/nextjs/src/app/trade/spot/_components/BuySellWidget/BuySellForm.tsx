import React, { useEffect, useMemo, useRef, useState } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import _ from "lodash"
import { Banana, ChevronsRight, Fuel, HandCoins, Shield, ShieldOff, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"
import { useGetTokenStats } from "@shotgun/hooks/trade"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import { EXECUTION_SOL_ADDRESS, PULSAR_SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import CurveIndicator from "~/app/trenches/_components/CurveIndicator"
import { GRADUATED_COLORS } from "~/app/trenches/_components/TokenRow"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator, UnderlineTab } from "~/components/ui"

import { marketColorMap, marketImageMap } from "@shotgun/types/trenches"
import { CurveStatus, TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import useTxClient from "~/context/TransactionsClientProvider"
import { env } from "~/env"
import { SpotWatchlist } from "../../WebsocketClient"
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

  return useMutation<(string | null)[], Error, SwapArgs[]>({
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
  token?: TokenInfo
  initialTradeType: "buy" | "sell"
}

export const useWatchlist = () => {
  return useQuery<SpotWatchlist | undefined>({
    queryKey: ["spot-watchlist"],
    queryFn: () => {
      return {}
    },
    // Enable real-time updates via WebSocket
    refetchInterval: false, // Disable polling since WebSocket handles updates
    staleTime: 0, // Always consider data stale to allow WebSocket updates
  })
}

const BuySellForm = ({ token, initialTradeType }: Props) => {
  const [amount, setAmount] = useState<string>("")
  const [outAmount, setOutAmount] = useState<bigint>(0n)
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<"buy" | "sell">(initialTradeType)
  const [isValidSwap, setIsValidSwap] = useState<string | null>("Enter an amount")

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

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)
  const { data: walletBalances } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: wallets?.map((wallet) => wallet.address) ?? [],
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const { data: tokenStats } = useGetTokenStats(solanaApiBaseUrl, {
    token: token?.metadata.address ?? "",
    timeframe: "24h",
  })

  const { data: watchlist } = useWatchlist()

  const isMigrating = useMemo(() => {
    if (!token) return false

    console.log(token.metadata.curve_status, token.pool.curve_percent)
    return (
      token.metadata.curve_status === CurveStatus.GRADUATING && token.pool.curve_percent === 100
    )
  }, [token])

  // TODO: check
  useEffect(() => {
    setTradeType(initialTradeType)
  }, [initialTradeType])

  const { inAmountUSD, outSymbol, inSymbol } = useMemo(() => {
    const solPrice = watchlist?.[EXECUTION_SOL_ADDRESS]?.price

    if (!solPrice) return { inAmountUSD: 0, outSymbol: "SOL" }

    const inputAmount = Number(amount) || 0
    const tokenPrice = token?.pool.price ?? 0

    return {
      inAmountUSD: inputAmount * (tradeType === "buy" ? solPrice : tokenPrice),
      outSymbol: tradeType === "buy" ? token?.metadata.symbol : "SOL",
      inSymbol: tradeType === "buy" ? "SOL" : token?.metadata.symbol,
    }
  }, [tradeType, amount, token, watchlist])

  const inTokenWalletBalance = useMemo(() => {
    if (!token) return 0

    return Object.entries(walletBalances).reduce(
      (acc, [_, entry]) => acc + Number(entry[token.metadata.address]?.balance ?? 0),
      0
    )
  }, [walletBalances, token])

  useEffect(() => {
    function validateSwap() {
      if (!token) {
        setIsValidSwap("Token not found")
        return null
      }

      if (!Number(amount)) {
        setIsValidSwap("Enter an amount")
        setOutAmount(0n)
        return null
      }

      if (Number(amount) < MIN_SOL_BUY_AMOUNT) {
        toast.info(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }
      // const solPrice = watchlist?.[EXECUTION_SOL_ADDRESS]?.price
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
        const walletBalance = walletBalances[wallet]
        console.log("activeWallets", activeWallets)
        if (!walletBalance) {
          console.log("wallet not found", wallet)

          console.log("walletBalances", walletBalances)
          console.log("walletBalance", walletBalance)
          throw new Error("wallet not found")
        }

        const inToken = walletBalance[buy ? PULSAR_SOL_ADDRESS : token.metadata.address]

        if (!inToken || !Number(inToken.balance)) {
          invalid.push({ address: wallet, error: `No ${inToken?.metadata?.symbol}} in wallet` })
          continue
        }

        noBalances = false

        if (Number(inToken.balance) < Number(amount)) {
          console.log("insufficient balance", wallet)
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      const tokenSymbol = buy ? "SOL" : token.metadata.symbol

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
        from_token: EXECUTION_SOL_ADDRESS,
        to_token: token.metadata.address,
        preset: currentPreset,
      }

      if (!buy) {
        if (!token.metadata.decimals) {
          toast.error("No token decimals found for this token")
          return
        }

        args = {
          amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** token.metadata.decimals)),
          from_token: token.metadata.address,
          to_token: EXECUTION_SOL_ADDRESS,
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
  }, [amount, token, tradeType, currentPreset, activeWallets, walletBalances])

  useEffect(() => {
    if (!token || !primaryWallet) return

    if (!debouncedInAmount) {
      setOutAmount(0n)
      return
    }

    const runSimulation = async () => {
      if (!debouncedInAmount) return

      const buy = tradeType === "buy"

      if (!token.metadata.decimals) {
        toast.error("No token decimals found for this token")
        return
      }

      if (Number(debouncedInAmount) === 0) {
        if (outAmount !== 0n) {
          setOutAmount(0n)
        }
        return
      }

      const restArgs = buy
        ? {
            from_token: EXECUTION_SOL_ADDRESS,
            to_token: token.metadata.address,
            amountWithDecimals: BigInt(Math.floor(Number(debouncedInAmount) * 10 ** 9)),
          }
        : {
            from_token: token.metadata.address,
            to_token: EXECUTION_SOL_ADDRESS,
            amountWithDecimals: BigInt(
              Math.floor(Number(debouncedInAmount) * 10 ** token.metadata.decimals)
            ),
          }

      try {
        const res = await simulateSwapMutation({
          wallet_address: primaryWallet,
          slippage: Number(currentPreset.slippage),
          ...restArgs,
        })

        const decimals = buy ? token.metadata.decimals : 9

        const newAmount = BigInt(Math.floor(res.amount_out / 10 ** decimals))

        setOutAmount(newAmount)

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
    token,
    tradeType,
    currentPreset,
    simulateSwapMutation,
    isValidSwap,
    outAmount,
  ])

  const onSwap = async () => {
    if (!validArgs.current || !token) {
      if (invalidWallets.current.length) {
        txSendFailedToaster(invalidWallets.current)
      }
      alert(`No valid wallets +${JSON.stringify(invalidWallets.current)} +${JSON.stringify(token)}`)
      return
    }

    const buy = tradeType === "buy"
    const tokenDecimals = token.metadata.decimals

    const { valid, invalid } = validateWallets({
      swapArgs: validArgs.current,
      walletBalances,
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
    if (!valid.length) {
      alert("No valid wallets")
      return
    }

    try {
      const res = await batchSwapMutation.mutateAsync(valid)

      res
        .filter((hash) => hash !== null)
        .forEach((hash) => {
          sendTx({
            hash,
            inToken: {
              decimals: buy ? 9 : (tokenDecimals ?? 0),
              symbol: buy ? "SOL" : (token.metadata.symbol ?? token.metadata.address),
            },
            outToken: {
              decimals: buy ? (tokenDecimals ?? 0) : 9,
              symbol: buy ? (token.metadata.symbol ?? token.metadata.address) : "SOL",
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
          {isMigrating && token && (
            <div className="bg-background/10 absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-md backdrop-blur-sm">
              <div className="flex min-h-0 flex-1 flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Image
                      alt=""
                      src={marketImageMap[token.pool.market]}
                      className="absolute-center size-4 shrink-0 rounded-full border-2"
                    />
                    <CurveIndicator
                      colors={marketColorMap[token.pool.market]}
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
                      src={marketImageMap[token.pool.market]}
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
                    {inTokenWalletBalance} {token?.metadata.symbol}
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
                disabled={!token}
                placeholder="0.00"
                onChange={(e) => {
                  setAmount(
                    parseInputValue(
                      e.target.value,
                      tradeType === "buy" ? 9 : (token?.metadata.decimals ?? 0)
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
                ≈ {formatAmount(Number(outAmount), { precision: 2 })} {outSymbol}
              </p>
            </div>
          </div>

          <p className="text-muted-foreground mt-2 text-xs">
            1 {token?.metadata.symbol} ≈ {formatCurrency(token?.pool.price ?? 0, { precision: 2 })}{" "}
            (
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
                        (Number(percentageValue) / 100) * Number(inTokenWalletBalance)
                      setAmount(
                        isNaN(calculatedAmount)
                          ? "0"
                          : calculatedAmount.toFixed(token?.metadata.decimals ?? 0)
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
                ? "Sell " + token?.metadata.symbol
                : "Buy " + token?.metadata.symbol)}
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 py-2">
          <div className="text-muted-foreground flex items-center gap-1">
            <Banana className="size-3 opacity-50" />
            {formatPercentage(currentPreset.slippage)}
          </div>
          <Separator orientation="vertical" />
          <div className="text-muted-foreground flex items-center gap-1">
            <Fuel className="size-3 opacity-50" />
            {formatAmount(currentPreset.prioFee, { precision: 2 })}
          </div>
          <Separator orientation="vertical" />
          <div className="text-muted-foreground flex items-center gap-1">
            <HandCoins className="size-3 opacity-50" />
            {formatAmount(currentPreset.bribe, { precision: 2 })}
          </div>
          <Separator orientation="vertical" />
          <div className="text-muted-foreground flex items-center gap-1">
            {currentPreset.antiMEV ? (
              <Shield className="size-3 opacity-50" />
            ) : (
              <ShieldOff className="size-3 opacity-50" />
            )}
            {currentPreset.antiMEV ? "On" : "Off"}
          </div>
        </div>
      </div>
    </>
  )
}

export default BuySellForm
