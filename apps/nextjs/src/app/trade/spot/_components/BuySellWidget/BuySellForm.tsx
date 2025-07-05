import React, { useEffect, useMemo, useRef, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Banana, Fuel, HandCoins, Shield, ShieldOff, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"
import { useGetTokenStats } from "@shotgun/hooks/trade"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import { EXECUTION_SOL_ADDRESS, PULSAR_SOL_ADDRESS } from "~/app/swap/_components/Swap"
import {
  txFailedToaster,
  txInvalidWalletsToaster,
  txToaster,
} from "~/app/swap/_components/SwapToaster"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator, UnderlineTab } from "~/components/ui"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { SpotWatchlist } from "../../WebsocketClient"
import WalletSelectionDropdown from "../WalletSelectionDropdown"
import { checkTransactionStatus } from "./transactions"
import { parseInputValue } from "./utils"

const filterTabs = ["Market", "Limit", "Adv."] as const
type FilterTab = (typeof filterTabs)[number]

const SOL_BUY_AMOUNTS = ["0.25", "0.5", "1", "2", "5", "10"]
const SELL_PERCENTAGES = ["10", "25", "50", "100"]

const useBatchSwapMutation = () => {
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
  const [outAmount, setOutAmount] = useState<number>(0)
  const [txHashes, setTxHashes] = useState<string[]>([])
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<"buy" | "sell">(initialTradeType)
  const [isValidSwap, setIsValidSwap] = useState<string | null>("Enter an amount")
  const debouncedInAmount = useDebounce(amount, 500)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [tradingWallets, setTradingWallets] = useState<string[]>(
    primaryWallet ? [primaryWallet] : []
  )

  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const currentPreset = useMemo(
    () => presets[activePreset][tradeType],
    [presets, activePreset, tradeType]
  )

  const queryClient = useQueryClient()
  const { formatCurrency } = useCurrencyFormatter()

  const batchSwapMutation = useBatchSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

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
  // TODO: check
  useEffect(() => {
    setTradeType(initialTradeType)
  }, [initialTradeType])

  const { inAmountUSD, outSymbol } = useMemo(() => {
    const solPrice = watchlist?.[EXECUTION_SOL_ADDRESS]?.price

    if (!solPrice) return { inAmountUSD: 0, outSymbol: "SOL" }

    const inputAmount = Number(amount) || 0
    const tokenPrice = token?.pool.price ?? 0

    return {
      inAmountUSD: inputAmount * (tradeType === "buy" ? solPrice : tokenPrice),
      outSymbol: tradeType === "buy" ? token?.metadata.symbol : "SOL",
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
        setOutAmount(0)
        return null
      }

      if (Number(amount) < 0.00001) {
        toast.info("Minimum buy amount is 0.00001 SOL")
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

      let noBalances = true
      let insufficientBalance = true

      const valid: string[] = []
      const invalid: { address: string; error: string }[] = []

      for (const wallet of tradingWallets) {
        const walletBalance = walletBalances[wallet]

        if (!walletBalance) {
          throw new Error("wallet not found")
        }

        const inToken =
          walletBalance[tradeType === "buy" ? PULSAR_SOL_ADDRESS : token.metadata.address]

        if (!inToken || !Number(inToken.balance)) {
          invalid.push({ address: wallet, error: `No ${token.metadata.symbol} in wallet` })
          continue
        }

        noBalances = false

        if (Number(inToken.balance) < Number(amount)) {
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      const tokenSymbol = tradeType === "buy" ? "SOL" : token.metadata.symbol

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
        amountWithDecimals: Number(amount) * 10 ** 9,
        from_token: EXECUTION_SOL_ADDRESS,
        to_token: token.metadata.address,
        preset: currentPreset,
      }

      if (tradeType === "sell") {
        args = {
          amountWithDecimals: Number(amount) * 10 ** token.metadata.decimals,
          from_token: token.metadata.address,
          to_token: EXECUTION_SOL_ADDRESS,
          preset: currentPreset,
        }
      }

      const validatedArgs = valid.map((wallet) => ({ wallet_address: wallet, ...args }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    }

    validateSwap()
  }, [amount, token, tradeType, currentPreset, tradingWallets, walletBalances])

  useEffect(() => {
    if (txHashes.length === 0 || !txHashes[0]) return

    const res = new Promise<{
      status: string
      hash: string
      inAmount?: number | null
      outAmount?: number | null
      inTokenSymbol?: string
      outTokenSymbol?: string
    }>((resolve) => {
      const interval = setInterval(() => {
        const inDecimals = tradeType === "buy" ? 9 : (token?.metadata.decimals ?? 0)
        const outDecimals = tradeType === "buy" ? (token?.metadata.decimals ?? 0) : 9

        txHashes.forEach((hash) => {
          void checkTransactionStatus(hash).then(({ status, inAmount, outAmount }) => {
            if (status === "pending") return

            if (status === "failed") {
              resolve({ hash, status })
              txFailedToaster(hash)
              clearInterval(interval)
              return
            }

            if (status === "confirmed") {
              resolve({
                hash,
                status,
                inAmount: Number(inAmount) / 10 ** inDecimals,
                outAmount: Number(outAmount) / 10 ** outDecimals,
                inTokenSymbol: tradeType === "buy" ? "SOL" : (token?.metadata.symbol ?? ""),
                outTokenSymbol: tradeType === "buy" ? (token?.metadata.symbol ?? "") : "SOL",
              })

              // Update wallet balances
              void queryClient.invalidateQueries({ queryKey: ["get-solana-wallet-token-balances"] })

              setTxHashes((prev) => prev.filter((h) => h !== hash))
              clearInterval(interval)
            }
          })
        })
      }, 2000)
    })

    txToaster(res)
  }, [queryClient, token?.metadata.decimals, token?.metadata.symbol, tradeType, txHashes])

  useEffect(() => {
    if (!token || !primaryWallet) return

    if (!debouncedInAmount) {
      setOutAmount(0)
      return
    }

    const runSimulation = async () => {
      if (!debouncedInAmount) return

      const restArgs =
        tradeType === "buy"
          ? {
              from_token: EXECUTION_SOL_ADDRESS,
              to_token: token.metadata.address,
              amountWithDecimals: Number(debouncedInAmount) * 10 ** 9,
            }
          : {
              from_token: token.metadata.address,
              to_token: EXECUTION_SOL_ADDRESS,
              amountWithDecimals: Number(debouncedInAmount) * 10 ** token.metadata.decimals,
            }

      try {
        const res = await simulateSwapMutation({
          wallet_address: primaryWallet,
          slippage: Number(currentPreset.slippage),
          ...restArgs,
        })

        const newAmount = res.amount_out / 10 ** (tradeType === "buy" ? token.metadata.decimals : 9)

        setOutAmount(newAmount)
      } catch (error) {
        console.log("Error:", error)
        setIsValidSwap("Route not available")
      }
    }

    if (debouncedInAmount) {
      void runSimulation()
    }

    const interval = setInterval(() => {
      if (debouncedInAmount) {
        void runSimulation()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [debouncedInAmount, primaryWallet, token, tradeType, currentPreset, simulateSwapMutation])

  const onSwap = async () => {
    if (invalidWallets.current.length > 0) {
      txInvalidWalletsToaster(invalidWallets.current)
    }

    if (!validArgs.current) return

    try {
      const result = await batchSwapMutation.mutateAsync(validArgs.current)

      setTxHashes((prev) => [...prev, ...result.filter((hash) => hash !== null)])
    } catch (error) {
      console.log("Error: batch swap", error)
    }
  }

  return (
    <>
      <Separator />

      <div className="border-border flex items-center justify-between border-b">
        <UnderlineTab
          disabled
          activeTab={filterTab}
          onChange={setFilterTab}
          tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <WalletSelectionDropdown
          selectedWallets={tradingWallets}
          setSelectedWallets={setTradingWallets}
        />
      </div>

      <div className="px-3 pt-2">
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
                    tradeType === "buy" ? 9 : token?.metadata.decimals
                  )
                )
              }}
              className="w-full border-none hover:bg-transparent!"
              inputClassname="text-2xl text-foreground font-medium px-0"
            />

            <Image
              alt={outSymbol ?? ""}
              src={outSymbol === "SOL" ? (token?.metadata.image ?? undefined) : "/Solana.svg"}
              className="border-border size-5 shrink-0 rounded-full border"
            />
          </div>

          <div className="flex items-center justify-between opacity-50">
            <p className="text-muted-foreground text-xs">{formatCurrency(inAmountUSD)}</p>

            {/* {isSimulating ? (
              <Skeleton className="h-4 w-12" />
            ) : ( */}
            <p className="text-muted-foreground text-xs">
              ≈ {formatAmount(outAmount, { precision: 2 })} {outSymbol}
            </p>
            {/* )} */}
          </div>
        </div>

        <p className="text-muted-foreground mt-2 text-xs">
          1 {token?.metadata.symbol} ≈ {formatCurrency(token?.pool.price ?? 0)} (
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
                <Button key={amountValue} variant="outline" onClick={() => setAmount(amountValue)}>
                  <Image
                    src="/Solana.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="border-border size-4 shrink-0 rounded-full border"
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

        <Button
          className={cn("w-full text-black transition-colors")}
          variant={tradeType === "sell" ? "destructive" : "default"}
          onClick={onSwap}
          disabled={!!isValidSwap}
        >
          {isValidSwap ||
            (tradeType === "sell"
              ? "Sell " + token?.metadata.symbol
              : "Buy " + token?.metadata.symbol)}
        </Button>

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
