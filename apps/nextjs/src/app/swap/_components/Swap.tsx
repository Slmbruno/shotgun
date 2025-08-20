"use client"

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePreserveInputCaretPosition } from "@react-awesome/use-preserve-input-caret-position"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowRightLeft, ArrowUpDown, RefreshCcw, Rocket, Settings, Wallet } from "lucide-react"
import { toast } from "sonner"

import { executeSwap, SwapArgs } from "../_hooks/swapExecution"
import useBuySellTokens from "../_hooks/useBuySellTokens"
import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useSimulateSwapMutation } from "@shotgun/hooks/swap"

import TokenSelectDialog from "~/app/swap/_components/TokenSelectDialog"
import { validateWallets } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { Button, Input, Skeleton } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTrigger } from "~/components/ui/Drawer"

import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { WebSocketClientProvider } from "~/app/trade/spot/WebsocketClient"
import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS, WSOL_ADDRESS } from "~/constants/solana"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useTxClient from "~/context/TransactionsClientProvider"
import SwapSettingsCard from "./SwapSettingsCard"
import { txSendFailedToaster } from "./SwapToaster"
import TokenPricesCard from "./TokenPricesCard"
import WalletSelectDropdown from "./WalletSelectDropdown"

const SOL_TOKEN = {
  address: "So11111111111111111111111111111111111111111",
  name: "Solana",
  denom: "SOL",
  image: "https://pulsar-images.s3.eu-west-1.amazonaws.com/tokens/Solana.png",
  decimals: 9,
  amount: null,
  price: null,
  price_change_24h: null,
  holders: null,
}

const USDC_TOKEN = {
  address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  name: "USD Coin",
  denom: "USDC",
  image:
    "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png",
  price: 1,
  amount: null,
  price_change_24h: null,
  decimals: 6,
  holders: null,
}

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

  return useMutation<{ hash: string | null; wallet_address: string }, Error, SwapArgs>({
    mutationFn: async (args) =>
      executeSwap(args, { baseUrl: executionApiBaseUrl, authToken, ...swapPreset }),
  })
}

export const useSolPrice = () => {
  return useQuery({
    queryKey: ["solana-price"],
    queryFn: async () => {
      const res = await fetch(
        `${solanaApiBaseUrl}/tokens/So11111111111111111111111111111111111111112/price?price_change=false`
      )
      return (await res.json()) as { price: number }
    },
  })
}

const Swap = () => {
  const [args, setArgs] = useState<SwapArgs | null>(null)
  const [tab, setTab] = useState<"auto" | "manual">("auto")
  const [inToken, setInToken] = useState<SwapToken>(USDC_TOKEN)
  const [outToken, setOutToken] = useState<SwapToken>(SOL_TOKEN)
  const [outAmount, setOutAmount] = useState(0)
  const [inAmount, setInAmount] = useState<string>("")
  const [isSimulating, setIsSimulating] = useState(false)
  const [isRateInverted, setIsRateInverted] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isSwapLoading, setIsSwapLoading] = useState(false)
  const [message, setMessage] = useState("Enter an amount")

  const { sendTx } = useTxClient()

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [swapWallet, setSwapWallet] = useState<string>(primaryWallet ?? "")

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const swapPreset = useSettingsStore((s) => s.swap)

  const [debouncedInAmount] = useDebounce(inAmount, 500)

  const inputRef = useRef<HTMLInputElement>(null)
  usePreserveInputCaretPosition(inputRef.current, { delimiters: ["."] })

  const isDesktop = useIsDesktop()
  const { walletBalances } = useWalletDataClient()
  const { formatCurrency } = useCurrencyFormatter()

  const { data: solPrice } = useSolPrice()
  const swapMutation = useSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  // Update SOL price of initial outToken
  useEffect(() => {
    setOutToken((prev) =>
      prev.denom === "SOL"
        ? {
            ...prev,
            price: solPrice?.price ?? 0,
          }
        : prev
    )
  }, [solPrice])

  const { buyTokens, sellTokens, isBuyTokensLoading, isSellTokensLoading } =
    useBuySellTokens(swapWallet)

  const displayRate = useMemo(() => {
    const rate = inAmount ? Number(inAmount) / outAmount : 0

    return isRateInverted ? rate : 1 / rate
  }, [inAmount, outAmount, isRateInverted])

  const { inTokenBalance, outTokenBalance } = useMemo(() => {
    return {
      inTokenBalance: Number(walletBalances?.[swapWallet]?.[inToken.address]?.balance ?? 0),
      outTokenBalance: Number(walletBalances?.[swapWallet]?.[outToken.address]?.balance ?? 0),
    }
  }, [inToken, outToken, walletBalances, swapWallet])

  const simulatedDiscrepancy = useMemo(() => {
    if (!outAmount || !inAmount) return 0

    const buyAmountUSD = outAmount * (outToken.price ?? 0)
    const sellAmountUSD = Number(inAmount) * (inToken.price ?? 0)

    return (buyAmountUSD / sellAmountUSD - 1) * 100
  }, [outAmount, inAmount, inToken, outToken])

  useEffect(() => {
    if (!Number(inAmount)) {
      setMessage("Enter an amount")
      setArgs(null)
      return
    }

    if (!inToken.decimals) {
      toast.error("No token decimals found for this token")
      setArgs(null)
      return
    }

    setArgs({
      wallet_address: swapWallet,
      amountWithDecimals: BigInt(Math.floor(Number(inAmount) * 10 ** inToken.decimals)),
      from_token: inToken.address === SOL_ADDRESS ? WSOL_ADDRESS : inToken.address,
      to_token: outToken.address === SOL_ADDRESS ? WSOL_ADDRESS : outToken.address,
      preset: swapPreset,
      useWSol: null,
    })

    if (Number(inAmount) > inTokenBalance) {
      setMessage(`Insufficent ${inToken.denom} funds`)
      setArgs(null)
      return
    }

    setMessage("valid")
  }, [inToken, outToken, inAmount, inTokenBalance, swapWallet, swapPreset])

  useEffect(() => {
    if (!swapWallet || message !== "valid") return

    if (!Number(debouncedInAmount)) {
      setOutAmount(0)
      setIsSimulating(false)
      return
    }

    const runSimulation = async () => {
      if (!inToken.decimals || !outToken.decimals) {
        toast.error("No token decimals found for this token")
        return
      }

      setIsSimulating(true)

      try {
        const res = await simulateSwapMutation({
          wallet_address: swapWallet,
          amountWithDecimals: BigInt(
            Math.floor(Number(debouncedInAmount) * 10 ** inToken.decimals)
          ),
          from_token: inToken.address === SOL_ADDRESS ? WSOL_ADDRESS : inToken.address,
          to_token: outToken.address === SOL_ADDRESS ? WSOL_ADDRESS : outToken.address,
          slippage: Number(swapPreset.slippage),
        })

        if ("error" in res) {
          if (
            res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP" ||
            res.error_type === "LowSolAmountForSwapException"
          ) {
            setMessage("Low SOL amount for swap")
          } else if (res.error.includes("not tradable")) {
            const errorAddress = res.error.split(" ")[2]

            const errorDenom = inToken.address === errorAddress ? inToken.denom : outToken.denom

            setMessage(`${errorDenom} is not tradable`)
          } else {
            setMessage(res.error)
          }

          clearInterval(interval)
          setIsSimulating(false)
          return
        }

        const newOutAmount = res.amount_out / 10 ** outToken.decimals
        setOutAmount(newOutAmount)
        setIsSimulating(false)
      } catch (error) {
        console.log("Error:", error)
        setMessage("Route not available")
        clearInterval(interval)
        setIsSimulating(false)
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
    swapWallet,
    message,
    inToken.address,
    inToken.decimals,
    outToken.address,
    outToken.decimals,
    simulateSwapMutation,
    swapPreset.slippage,
    inToken.denom,
    outToken.denom,
  ])

  const manualSimulation = useCallback(async () => {
    if (!inToken.decimals || !outToken.decimals) {
      toast.error("No token decimals found for this token")
      return
    }

    setIsSimulating(true)

    try {
      const res = await simulateSwapMutation({
        wallet_address: swapWallet,
        amountWithDecimals: BigInt(Math.floor(Number(inAmount) * 10 ** inToken.decimals)),
        from_token: inToken.address === SOL_ADDRESS ? WSOL_ADDRESS : inToken.address,
        to_token: outToken.address === SOL_ADDRESS ? WSOL_ADDRESS : outToken.address,
        slippage: Number(swapPreset.slippage),
      })

      if ("error" in res) {
        if (
          res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP" ||
          res.error_type === "LowSolAmountForSwapException"
        ) {
          setMessage("Low SOL amount for swap")
        } else if (res.error.includes("not tradable")) {
          const errorAddress = res.error.split(" ")[2]

          const errorDenom = inToken.address === errorAddress ? inToken.denom : outToken.denom

          setMessage(`${errorDenom} is not tradable`)
        } else {
          setMessage(res.error)
        }
        setIsSimulating(false)
        return
      }

      const newOutAmount = res.amount_out / 10 ** outToken.decimals
      setOutAmount(newOutAmount)
      setMessage("valid")
      setIsSimulating(false)
    } catch (error) {
      console.log("Error:", error)
      setMessage("Route not available")
      setIsSimulating(false)
    }
  }, [
    inAmount,
    inToken.address,
    inToken.decimals,
    inToken.denom,
    outToken.address,
    outToken.decimals,
    outToken.denom,
    simulateSwapMutation,
    swapPreset.slippage,
    swapWallet,
  ])

  const onSwap = async () => {
    if (!args) {
      console.log(args)
      alert("No args or tokens")
      return
    }

    setIsSwapLoading(true)

    try {
      const { valid, invalid } = validateWallets({
        swapArgs: [args],
        walletBalances: walletBalances ?? {},
        amount: inAmount,
        inDecimals: inToken.decimals,
        outDecimals: outToken.decimals,
        currentPreset: swapPreset,
        isBuy: inToken.address === WSOL_ADDRESS || inToken.address === SOL_ADDRESS, // TODO: CHECK
      })

      invalid.forEach((wallet) => {
        txSendFailedToaster([{ address: wallet.address, error: wallet.error }])
      })

      if (!valid.length) return

      const res = await swapMutation.mutateAsync(valid[0]!)

      if (!res.hash) return

      sendTx({
        type: "buy",
        hash: res.hash,
        inToken: {
          address: inToken.address,
          decimals: inToken.decimals,
          symbol: inToken.denom ?? inToken.address,
        },
        outToken: {
          decimals: outToken.decimals,
          symbol: outToken.denom ?? outToken.address,
        },
        wallet_address: res.wallet_address,
      })

      setIsSwapLoading(false)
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
            "bg-background from-background/0 to-foreground/[0.04] relative z-20 flex w-full flex-col gap-3 overflow-clip rounded-xl border bg-gradient-to-b p-3 transition-all duration-300 ease-in-out lg:w-lg",
            showSettings ? "lg:-translate-x-[calc(50%+10px)]" : "lg:translate-x-0"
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
              {tab === "manual" &&
                (isDesktop ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSettings(!showSettings)}
                  >
                    <Settings className="stroke-foreground-tertiary size-4" />
                  </Button>
                ) : (
                  <Drawer open={showSettings} onOpenChange={setShowSettings}>
                    <DrawerTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Settings className="stroke-foreground-tertiary size-4" />
                      </Button>
                    </DrawerTrigger>

                    <DrawerContent className="p-2">
                      <SwapSettingsCard
                        solPrice={inToken.price ?? 0}
                        onClose={() => setShowSettings(false)}
                      />
                    </DrawerContent>
                  </Drawer>
                ))}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => void manualSimulation()}
                disabled={isSimulating || !inAmount}
              >
                <RefreshCcw
                  className={cn(
                    "size-4",
                    isSimulating ? "stroke-primary animate-spin" : "stroke-foreground-tertiary"
                  )}
                />
              </Button>

              {isDesktop && (
                <WalletSelectDropdown wallet={swapWallet} setSelectedWallet={setSwapWallet} />
              )}
            </div>
          </div>

          <div className="relative flex flex-col gap-2">
            <SwapWrapper
              title="Selling"
              denom={inToken.denom}
              amount={inTokenBalance}
              activeWallets={activeWallets}
              setAmount={(amount) => setInAmount(amount.toString())}
              decimals={inToken.decimals}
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
                  ref={inputRef}
                  type="text"
                  max={inTokenBalance}
                  placeholder="0.0"
                  className="border-none hover:bg-transparent!"
                  inputClassname="text-3xl px-0 text-right"
                  value={inAmount}
                  onChange={(e) => {
                    const parsedInAmount = parseInputValue(e.target.value, inToken.decimals)

                    if (Number(inAmount) !== Number(parsedInAmount)) {
                      setIsSimulating(true)
                    }

                    setInAmount(parsedInAmount)
                  }}
                />
                <p className="text-foreground-tertiary mt-2 text-end text-xs">
                  {formatCurrency(inAmount ? Number(inAmount) * (inToken.price ?? 0) : 0)}
                </p>
              </div>
            </SwapWrapper>

            <SwitchButton onClick={switchTokens} />

            <SwapWrapper
              title="Buying"
              denom={outToken.denom}
              amount={outTokenBalance}
              activeWallets={activeWallets}
            >
              <TokenSelectDialog
                type="buy"
                pairToken={inToken}
                tokens={buyTokens}
                switchTokens={switchTokens}
                token={outToken}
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
                    value={outAmount}
                    className="border-none hover:bg-transparent!"
                    inputClassname="text-3xl px-0 text-right"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <p className="text-foreground-tertiary mt-2 text-end text-xs">
                      {formatCurrency(outAmount * (outToken.price ?? 0))}
                    </p>

                    {simulatedDiscrepancy < 0 && (
                      <p className="text-foreground-tertiary/50 mt-2 text-end text-xs">
                        ({formatPercentage(simulatedDiscrepancy, { precision: 2 })})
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
                <p className="text-foreground-tertiary">Rate</p>
                <p>
                  1 {isRateInverted ? outToken.denom : inToken.denom} ≈{" "}
                  {formatAmount(displayRate, { precision: 12 })}{" "}
                  {isRateInverted ? inToken.denom : outToken.denom}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsRateInverted(!isRateInverted)}
                >
                  <ArrowRightLeft className="stroke-foreground-tertiary size-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between gap-2 px-2">
                <p className="text-foreground-tertiary">Max slippage</p>
                <p>{swapPreset.slippage}%</p>
              </div>
            </div>
          )}
        </div>

        {isDesktop && (
          <div
            className={cn(
              "transition-all duration-300 ease-in-out",
              showSettings
                ? "lg:translate-x-[calc(50%+10px)] lg:opacity-100"
                : "lg:translate-x-0 lg:opacity-0",
              "absolute top-0 left-0 z-10"
            )}
          >
            {tab === "manual" && (
              <SwapSettingsCard
                solPrice={inToken.price ?? 0}
                onClose={() => setShowSettings(false)}
              />
            )}
          </div>
        )}

        <TokenPricesCard showSettings={showSettings} inToken={inToken} outToken={outToken} />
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
  denom: string | null
  title: string
  setAmount?: (amount: string) => void
  isSimulating?: boolean
  decimals?: number
}) {
  return (
    <section className="bg-card rounded-xl border p-2 lg:p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="truncate text-xs font-semibold whitespace-nowrap">{title}</p>

        {activeWallets.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Wallet className="stroke-foreground-tertiary size-3" />
              <p className="text-foreground-tertiary truncate">
                {amount} {denom}
              </p>
            </div>

            {setAmount && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setAmount((amount / 2).toFixed(decimals ?? 0).toString())}
                  className="bg-input rounded-md px-1 py-0.5 hover:bg-white/10 lg:px-2 lg:py-1"
                >
                  HALF
                </button>
                <button
                  onClick={() => setAmount(amount.toString())}
                  className="bg-input rounded-md px-1 py-0.5 hover:bg-white/10 lg:px-2 lg:py-1"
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
