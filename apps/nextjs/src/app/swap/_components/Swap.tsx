"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowRightLeft, ArrowUpDown, RefreshCcw, Rocket, Settings, Wallet } from "lucide-react"

import { executeSwap, SwapArgs } from "../_hooks/swapExecution"
import useBuySellTokens from "../_hooks/useBuySellTokens"
import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"

import TokenSelectDialog from "~/app/swap/_components/TokenSelectDialog"
import { checkTransactionStatus } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { Button, Input, Skeleton } from "~/components/ui"

import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { WebSocketClientProvider } from "~/app/trade/spot/WebsocketClient"
import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import SwapSettingsCard from "./SwapSettingsCard"
import { txFailedToaster, txToaster } from "./SwapToaster"
import TokenPricesCard from "./TokenPricesCard"
import WalletSelectDropdown from "./WalletSelectDropdown"

export const PULSAR_SOL_ADDRESS = "So11111111111111111111111111111111111111111"
export const EXECUTION_SOL_ADDRESS = "So11111111111111111111111111111111111111112"

const SwitchButton = ({ onClick }: { onClick: () => void }) => (
  <div className="absolute-center">
    <button
      onClick={onClick}
      className="bg-background border-muted grid size-9 shrink-0 place-content-center rounded-full border-2 hover:bg-white/10"
    >
      <ArrowUpDown className="stroke-text-secondary size-4" />
    </button>
  </div>
)

const useSwapMutation = () => {
  const authToken = useAccountStore((s) => s.authToken) ?? ""

  const swapPreset = useSettingsStore((s) => s.swap)

  return useMutation<string | null, Error, SwapArgs>({
    mutationFn: async (args) =>
      executeSwap(args, { baseUrl: executionApiBaseUrl, authToken, ...swapPreset }),
  })
}

const Swap = () => {
  const [args, setArgs] = useState<SwapArgs | null>(null)
  const [tab, setTab] = useState<"auto" | "manual">("auto")
  const [inToken, setInToken] = useState<SwapToken | null>(null)
  const [outToken, setOutToken] = useState<SwapToken | null>(null)
  const [outAmount, setOutAmount] = useState(0)
  const [inAmount, setInAmount] = useState<string | undefined>()
  const [isSimulating, setIsSimulating] = useState(false)
  const [isRateInverted, setIsRateInverted] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isSwapLoading, setIsSwapLoading] = useState(false)
  const [message, setMessage] = useState<
    | "valid"
    | "Route not available"
    | `Insufficent ${string} funds`
    | "Enter an amount"
    | "Please select a token"
  >("Enter an amount")
  const [txHashes, setTxHashes] = useState<string[]>([])

  const queryClient = useQueryClient()

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [swapWallet, setSwapWallet] = useState<string>(primaryWallet ?? "")

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const swapPreset = useSettingsStore((s) => s.swap)

  const debouncedInAmount = useDebounce(inAmount, 500)
  const { formatCurrency } = useCurrencyFormatter()

  const swapMutation = useSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  const { data: walletBalances } = useGetSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      address: swapWallet,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const { buyTokens, sellTokens, isBuyTokensLoading, isSellTokensLoading } =
    useBuySellTokens(swapWallet)

  const displayRate = useMemo(() => {
    const rate = inAmount ? Number(inAmount) / outAmount : 0

    return isRateInverted ? rate : 1 / rate
  }, [inAmount, outAmount, isRateInverted])

  const { inTokenBalance, outTokenBalance } = useMemo(() => {
    const balances = Object.values(walletBalances ?? {})

    return {
      inTokenBalance: inToken
        ? Number(balances.find((token) => token.metadata?.symbol === inToken.denom)?.balance ?? 0)
        : 0,
      outTokenBalance: outToken
        ? Number(balances.find((token) => token.metadata?.symbol === outToken.denom)?.balance ?? 0)
        : 0,
    }
  }, [inToken, outToken, walletBalances])

  const simulatedDiscrepancy = useMemo(() => {
    if (!outAmount || !inAmount || !inToken || !outToken) return 0

    const buyAmountUSD = outAmount * (outToken.price ?? 0)
    const sellAmountUSD = Number(inAmount) * (inToken.price ?? 0)

    return (buyAmountUSD / sellAmountUSD - 1) * 100
  }, [outAmount, inAmount, inToken, outToken])

  useEffect(() => {
    if (!inToken || !outToken) {
      setMessage("Please select a token")
      setArgs(null)
      return
    }

    if (!Number(inAmount)) {
      setMessage("Enter an amount")
      setArgs(null)
      return
    }

    setArgs({
      wallet_address: swapWallet,
      amountWithDecimals: Number(inAmount) * 10 ** inToken.decimals,
      from_token: inToken.address === PULSAR_SOL_ADDRESS ? EXECUTION_SOL_ADDRESS : inToken.address,
      to_token: outToken.address === PULSAR_SOL_ADDRESS ? EXECUTION_SOL_ADDRESS : outToken.address,
      preset: swapPreset,
    })

    if (Number(inAmount) > inTokenBalance) {
      setMessage(`Insufficent ${inToken.denom} funds`)
      setArgs(null)
      return
    }

    setMessage("valid")
  }, [inToken, outToken, inAmount, inTokenBalance, swapWallet, swapPreset])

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
        void checkTransactionStatus(txHashes[0]!).then((data) => {
          if (data.status === "pending") return

          if (data.status === "failed") {
            resolve({ hash: txHashes[0]!, status: data.status })
            txFailedToaster(txHashes[0]!)
            clearInterval(interval)
            setTxHashes((prev) => prev.filter((hash) => hash !== txHashes[0]))
            return
          }

          if (data.status === "confirmed") {
            resolve({
              hash: txHashes[0]!,
              status: data.status,
              inAmount: Number(data.inAmount) / 10 ** (inToken?.decimals ?? 0),
              outAmount: Number(data.outAmount) / 10 ** (outToken?.decimals ?? 0),
              inTokenSymbol: inToken?.denom ?? "",
              outTokenSymbol: outToken?.denom ?? "",
            })

            // Update wallet balances
            void queryClient.invalidateQueries({ queryKey: ["get-solana-wallet-token-balances"] })

            clearInterval(interval)
            setTxHashes((prev) => prev.filter((hash) => hash !== txHashes[0]))
          }
        })
      }, 2000)
    })

    txToaster(res)
  }, [inToken, outToken, queryClient, txHashes])

  const runSimulation = useCallback(async () => {
    if (!inToken || !outToken || !swapWallet || !debouncedInAmount) return

    setIsSimulating(true)

    try {
      const res = await simulateSwapMutation({
        wallet_address: swapWallet,
        amountWithDecimals: Number(inAmount) * 10 ** inToken.decimals,
        from_token:
          inToken.address === PULSAR_SOL_ADDRESS ? EXECUTION_SOL_ADDRESS : inToken.address,
        to_token:
          outToken.address === PULSAR_SOL_ADDRESS ? EXECUTION_SOL_ADDRESS : outToken.address,
        slippage: Number(swapPreset.slippage),
      })

      setOutAmount(res.amount_out / 10 ** outToken.decimals)
      setIsSimulating(false)
    } catch (error) {
      console.log("Error:", error)
      setMessage("Route not available")
      setIsSimulating(false)
    }
  }, [swapPreset, debouncedInAmount, inAmount, inToken, outToken, simulateSwapMutation, swapWallet])

  useEffect(() => {
    if (!debouncedInAmount) {
      setOutAmount(0)
      return
    }

    void runSimulation()

    const interval = setInterval(() => {
      void runSimulation()
    }, 5000)

    return () => clearInterval(interval)
  }, [runSimulation, debouncedInAmount])
  useEffect(() => {
    if (!inAmount || !inToken || !outToken) return

    const inAmountUSD = Number(inAmount) * (inToken.price ?? 0)
    const calculatedOutAmount = inAmountUSD / (outToken.price ?? 0)

    setOutAmount(calculatedOutAmount)
  }, [inAmount, inToken, outToken])

  const onSwap = async () => {
    if (!args) return

    setIsSwapLoading(true)

    try {
      const res = await swapMutation.mutateAsync(args)
      console.log("res", res)
      if (res) {
        setTxHashes((prev) => [...prev, res])
      }
    } catch (error) {
      console.log("Error:", error)
      setIsSwapLoading(false)
    }
  }

  const switchTokens = () => {
    setOutToken(inToken)
    setInToken(outToken)
  }

  return (
    <WebSocketClientProvider>
      <div className="relative mx-auto">
        <div
          className={cn(
            "bg-background border-border from-background/0 to-foreground/[0.04] relative z-20 flex w-lg flex-col gap-3 overflow-clip rounded-xl border bg-gradient-to-b p-3 transition-all duration-300 ease-in-out",
            showSettings ? "-translate-x-[calc(50%+10px)]" : "translate-x-0"
          )}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <MainTab
                activeTab={tab}
                role="swapTab"
                className="w-fit"
                onChange={(val) => setTab(val)}
                tabs={[
                  { label: "Auto", value: "auto" },
                  { label: "Manual", value: "manual" },
                ]}
              />
            </div>

            <div className="flex items-center gap-2">
              {tab === "manual" && (
                <Button variant="ghost" size="icon" onClick={() => setShowSettings(!showSettings)}>
                  <Settings className="stroke-muted-foreground size-4" />
                </Button>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => void runSimulation()}
                disabled={isSimulating}
              >
                <RefreshCcw
                  className={cn(
                    "stroke-muted-foreground size-4",
                    isSimulating ? "animate-spin" : ""
                  )}
                />
              </Button>

              <WalletSelectDropdown wallet={swapWallet} setSelectedWallet={setSwapWallet} />
            </div>
          </div>

          <div className="relative flex flex-col gap-2">
            <SwapWrapper
              title="Selling"
              denom={inToken?.denom ?? ""}
              amount={inTokenBalance}
              activeWallets={activeWallets}
              setAmount={(amount) => setInAmount(amount.toString())}
              decimals={inToken?.decimals ?? 0}
            >
              <TokenSelectDialog
                type="sell"
                pairToken={outToken}
                switchTokens={switchTokens}
                tokens={sellTokens}
                token={inToken}
                isLoading={isSellTokensLoading}
                onSubmit={(token) => setInToken(token)}
              />

              <div>
                <Input
                  type="text"
                  max={inTokenBalance}
                  placeholder="0.0"
                  className="border-none hover:bg-transparent!"
                  inputClassname="text-3xl px-0 text-right"
                  value={inAmount === undefined ? "" : inAmount}
                  onChange={(e) =>
                    setInAmount(parseInputValue(e.target.value, inToken?.decimals ?? 0))
                  }
                />
                <p className="text-muted-foreground mt-2 text-end text-xs">
                  {formatCurrency(inAmount ? Number(inAmount) * (inToken?.price ?? 0) : 0)}
                </p>
              </div>
            </SwapWrapper>

            <SwitchButton onClick={switchTokens} />

            <SwapWrapper
              title="Buying"
              denom={outToken?.denom ?? ""}
              amount={outTokenBalance}
              activeWallets={activeWallets}
            >
              <TokenSelectDialog
                type="buy"
                pairToken={inToken ?? null}
                tokens={buyTokens}
                switchTokens={switchTokens}
                token={outToken ?? null}
                isLoading={isBuyTokensLoading}
                onSubmit={(token) => setOutToken(token)}
              />

              {isSimulating ? (
                <div className="flex flex-col items-end gap-2">
                  <Skeleton className="h-9 w-28" />
                  <Skeleton className="h-4 w-12" />
                </div>
              ) : (
                <div>
                  <Input
                    disabled
                    value={formatAmount(outAmount)}
                    className="border-none hover:bg-transparent!"
                    inputClassname="text-3xl px-0 text-right"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <p className="text-muted-foreground mt-2 text-end text-xs">
                      {formatCurrency(outAmount * (outToken?.price ?? 0))}
                    </p>

                    {simulatedDiscrepancy < 0 && (
                      <p className="text-muted-foreground/50 mt-2 text-end text-xs">
                        ({formatPercentage(simulatedDiscrepancy)})
                      </p>
                    )}
                  </div>
                </div>
              )}
            </SwapWrapper>
          </div>

          <Button
            className="w-full gap-2"
            disabled={message !== "valid" || isSwapLoading}
            onClick={onSwap}
            variant={
              message === "Route not available"
                ? "destructive"
                : message.includes("Insufficent")
                  ? "alert"
                  : "default"
            }
          >
            {isSwapLoading ? <Loader size={16} /> : <Rocket size={16} />}
            {message === "valid" ? "Swap" : message}
          </Button>

          {!!inAmount && !!outAmount && (
            <div className="flex justify-between">
              <div className="flex items-center gap-1 px-2">
                <p className="text-muted-foreground">Rate</p>
                <p>
                  1 {isRateInverted ? outToken?.denom : inToken?.denom} ≈{" "}
                  {formatAmount(displayRate, { precision: 12 })}{" "}
                  {isRateInverted ? inToken?.denom : outToken?.denom}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsRateInverted(!isRateInverted)}
                >
                  <ArrowRightLeft className="stroke-muted-foreground size-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between gap-2 px-2">
                <p className="text-muted-foreground">Max slippage</p>
                <p>{swapPreset.slippage}%</p>
              </div>
            </div>
          )}
        </div>

        <div
          className={cn(
            "transition-all duration-300 ease-in-out",
            showSettings ? "translate-x-[calc(50%+10px)] opacity-100" : "translate-x-0 opacity-0",
            "absolute top-0 left-0 z-10"
          )}
        >
          {tab === "manual" && (
            <SwapSettingsCard
              solPrice={inToken?.price ?? 0}
              onClose={() => setShowSettings(false)}
            />
          )}
        </div>

        {inToken && outToken && (
          <TokenPricesCard showSettings={showSettings} inToken={inToken} outToken={outToken} />
        )}
      </div>
    </WebSocketClientProvider>
  )
}

function SwapWrapper({
  children,
  activeWallets,
  amount,
  denom,
  title,
  setAmount,
  decimals,
}: {
  children: React.ReactNode
  activeWallets: string[]
  amount: number
  denom: string
  title: string
  setAmount?: (amount: string) => void
  isSimulating?: boolean
  decimals?: number
}) {
  return (
    <section className="bg-card border-border rounded-xl border p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold">{title}</p>

        {activeWallets.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Wallet className="stroke-muted-foreground size-3" />
              <p className="text-muted-foreground">
                {amount} {denom}
              </p>
            </div>

            {setAmount && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setAmount((amount / 2).toFixed(decimals ?? 0).toString())}
                  className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                >
                  HALF
                </button>
                <button
                  onClick={() => setAmount(amount.toString())}
                  className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                >
                  MAX
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">{children}</div>
    </section>
  )
}

export default Swap
