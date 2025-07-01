"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { ArrowRightLeft, ArrowUpDown, RefreshCcw, Rocket, Settings, Wallet } from "lucide-react"
import { toast } from "sonner"

import useBuySellTokens from "../_hooks/useBuySellTokens"
import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"
import { useSimulateSwapMutation, useSwapMutation } from "@shotgun/hooks/swap"
import { SwapArgs } from "node_modules/@shotgun/hooks/src/swap/utils"

import TokenSelectDialog from "~/app/swap/_components/TokenSelectDialog"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { Button, Input, Skeleton } from "~/components/ui"

import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import SwapSettingsCard from "./SwapSettingsCard"
import TokenPricesCard from "./TokenPricesCard"
import WalletSelectDropdown from "./WalletSelectDropdown"

export const PULSAR_SOL_ADDRESS = "So11111111111111111111111111111111111111111"
export const SOL_ADDRESS = "So11111111111111111111111111111111111111112"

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

const Swap = () => {
  const [tab, setTab] = useState<"auto" | "manual">("auto")
  const [sellToken, setSellToken] = useState<SwapToken | null>(null)
  const [buyToken, setBuyToken] = useState<SwapToken | null>(null)
  const [buyAmount, setBuyAmount] = useState(0)
  const [sellAmount, setSellAmount] = useState<number | undefined>()
  const [isSimulating, setIsSimulating] = useState(false)
  const [isRateInverted, setIsRateInverted] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isSwapLoading, setIsSwapLoading] = useState(false)
  const [isValidSwap, setIsValidSwap] = useState<string>("")

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [swapWallet, setSwapWallet] = useState<string>(primaryWallet ?? "")

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const { formatCurrency } = useCurrencyFormatter()

  const { buyTokens, sellTokens, isBuyTokensLoading, isSellTokensLoading } =
    useBuySellTokens(swapWallet)

  const swapMutation = useSwapMutation(executionApiBaseUrl)
  const simulateSwapMutation = useSimulateSwapMutation(executionApiBaseUrl)
  const debouncedSellAmount = useDebounce(sellAmount, 500)

  const { data: walletBalances } = useGetSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      address: swapWallet,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const displayRate = useMemo(() => {
    const rate = sellAmount ? sellAmount / buyAmount : 0

    return isRateInverted ? rate : 1 / rate
  }, [sellAmount, buyAmount, isRateInverted])

  const { sellTokenAmount, buyTokenAmount } = useMemo(() => {
    const balances = Object.values(walletBalances ?? {})

    return {
      sellTokenAmount: sellToken
        ? Number(balances.find((token) => token.metadata?.symbol === sellToken.denom)?.balance ?? 0)
        : 0,
      buyTokenAmount: buyToken
        ? Number(balances.find((token) => token.metadata?.symbol === buyToken.denom)?.balance ?? 0)
        : 0,
    }
  }, [sellToken, buyToken, walletBalances])

  useEffect(() => {
    setIsSwapLoading(true)

    if (!sellToken || !buyToken) {
      setIsValidSwap("Please select a token")
      setIsSwapLoading(false)
      return
    }

    if (sellAmount) {
      const sellAmountUSD = sellAmount * (sellToken.price ?? 0)
      const calculatedBuyAmount = sellAmountUSD / (buyToken.price ?? 0)

      setBuyAmount(calculatedBuyAmount)
    }

    if (sellAmount && sellAmount > sellTokenAmount) {
      setIsValidSwap(`Insufficent ${sellToken.denom} funds`)
    } else {
      setIsValidSwap("valid")
    }

    setIsSwapLoading(false)
  }, [sellAmount, sellToken, buyToken, sellTokenAmount])

  const switchTokens = () => {
    setBuyToken(sellToken)
    setSellToken(buyToken)
  }

  const validateSwapArgs = useCallback(() => {
    if (!sellToken || !buyToken) {
      setIsValidSwap("Please select a token")
      return null
    }

    if (!sellAmount) {
      setIsValidSwap("Please enter a valid amount")
      return null
    }

    const args: SwapArgs = {
      wallet_address: swapWallet,
      amount: sellAmount * 10 ** sellToken.decimals,
      from_token: sellToken.address === PULSAR_SOL_ADDRESS ? SOL_ADDRESS : sellToken.address,
      to_token: buyToken.address === PULSAR_SOL_ADDRESS ? SOL_ADDRESS : buyToken.address,
      preset: presets[activePreset].buy,
    }

    return args
  }, [sellToken, buyToken, sellAmount, swapWallet, presets, activePreset])

  const handleSwapSimulation = useCallback(async () => {
    setIsSimulating(true)

    try {
      const args = validateSwapArgs()

      if (!args) return

      const res = await simulateSwapMutation.mutateAsync(args)

      setBuyAmount(res.amount_out)
    } catch (error) {
      console.log("Error:", error)
      setIsValidSwap("Route not available")
    } finally {
      setIsSimulating(false)
    }
  }, [validateSwapArgs, simulateSwapMutation])

  const swappingToaster = () => {
    return toast.custom(() => (
      <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
        <p className="text-base font-semibold">Swap Initialized</p>

        <div className="flex items-center gap-2">
          <Loader size={16} />
          <p className="text-muted-foreground">Processing Transaction</p>
        </div>
      </div>
    ))
  }

  // const successToaster = (data: { transaction_hash: string; blockchain_res: BlockchainRes }) => {
  //   return toast.custom((t) => (
  //     <div className="realtive bg-muted text-foreground border-border w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
  //       <div className="flex justify-between">
  //         <div className="space-y-2">
  //           <p className="text-base font-semibold">
  //             Transaction {data.blockchain_res.result.value[0].confirmationStatus}
  //           </p>
  //           <p className="text-muted-foreground">
  //             Successfully swapped {sellAmount} {sellToken?.denom} for {buyAmount} {buyToken?.denom}
  //           </p>
  //         </div>
  //         <Button
  //           variant="ghost"
  //           className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
  //           onClick={() => toast.dismiss(t)}
  //           aria-label="Close banner"
  //         >
  //           <XIcon
  //             size={16}
  //             className="opacity-60 transition-opacity group-hover:opacity-100"
  //             aria-hidden="true"
  //           />
  //         </Button>
  //       </div>

  //       <div className="flex items-center gap-2">
  //         <CircleCheckBig className="stroke-positive shrink-0" size={16} aria-hidden="true" />
  //         <a
  //           target="_blank"
  //           rel="noreferrer noopener"
  //           href={`https://solscan.io/tx/${data.transaction_hash}`}
  //           className="text-muted-foreground! hover:text-foreground! underline!"
  //         >
  //           View Transaction
  //         </a>
  //       </div>
  //     </div>
  //   ))
  // }

  const onSubmit = () => {
    const args = validateSwapArgs()

    if (!args) return

    setIsSwapLoading(true)
    swappingToaster()

    swapMutation.mutate(args, {
      onError: () => {
        toast.error("Swap failed")
        setIsSwapLoading(false)
      },
      onSuccess: () => {
        setIsSwapLoading(false)
        // successToaster(data)
      },
    })
  }

  const simulatedDiscrepancy = useMemo(() => {
    if (!buyAmount || !sellAmount || !sellToken || !buyToken) return 0

    const buyAmountUSD = buyAmount * (buyToken.price ?? 0)
    const sellAmountUSD = sellAmount * (sellToken.price ?? 0)

    return (buyAmountUSD / sellAmountUSD - 1) * 100
  }, [buyAmount, sellAmount, sellToken, buyToken])

  useEffect(() => {
    if (debouncedSellAmount !== undefined) {
      void handleSwapSimulation()
    }

    const interval = setInterval(() => {
      if (debouncedSellAmount !== undefined) {
        void handleSwapSimulation()
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [debouncedSellAmount])

  const renderSwapButton = () => {
    let variant: "default" | "destructive" | "alert" = "default"

    switch (isValidSwap) {
      case "Route not available":
        variant = "destructive"
        break
      case `Insufficent ${sellToken?.denom} funds`:
        variant = "alert"
        break
      case "Please enter a valid amount":
        variant = "alert"
        break
    }

    return (
      <Button
        className="w-full gap-2"
        disabled={isValidSwap !== "valid" || isSwapLoading}
        onClick={onSubmit}
        variant={variant}
      >
        {isSwapLoading ? <Loader size={16} /> : <Rocket size={16} />}
        {isValidSwap === "valid" ? "Swap" : isValidSwap}
      </Button>
    )
  }
  return (
    <div className="relative">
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
              onClick={handleSwapSimulation}
              disabled={isSimulating}
            >
              <RefreshCcw
                className={cn("stroke-muted-foreground size-4", isSimulating ? "animate-spin" : "")}
              />
            </Button>

            <WalletSelectDropdown wallet={swapWallet} setSelectedWallet={setSwapWallet} />
          </div>
        </div>

        <div className="relative flex flex-col gap-2">
          <SwapWrapper
            title="Selling"
            denom={sellToken?.denom ?? ""}
            amount={sellTokenAmount}
            activeWallets={activeWallets}
            setAmount={(amount) => setSellAmount(amount)}
          >
            <TokenSelectDialog
              type="sell"
              pairToken={buyToken}
              switchTokens={switchTokens}
              tokens={sellTokens}
              token={sellToken}
              isLoading={isSellTokensLoading}
              onSubmit={(token) => setSellToken(token)}
            />

            <div>
              <Input
                type="number"
                min={0}
                max={sellTokenAmount}
                placeholder="0.00"
                step={0.0000000001}
                className="border-none hover:bg-transparent!"
                inputClassname="text-3xl px-0 text-right"
                value={sellAmount === undefined ? "" : sellAmount}
                onChange={(e) => {
                  const value = e.target.value === "" ? undefined : Number(e.target.value)
                  setSellAmount(value)
                }}
              />
              <p className="text-muted-foreground mt-2 text-end text-xs">
                {formatCurrency(sellAmount ? sellAmount * (sellToken?.price ?? 0) : 0)}
              </p>
            </div>
          </SwapWrapper>

          <SwitchButton onClick={switchTokens} />

          <SwapWrapper
            title="Buying"
            denom={buyToken?.denom ?? ""}
            amount={buyTokenAmount}
            activeWallets={activeWallets}
          >
            <TokenSelectDialog
              type="buy"
              pairToken={sellToken ?? null}
              tokens={buyTokens}
              switchTokens={switchTokens}
              token={buyToken ?? null}
              isLoading={isBuyTokensLoading}
              onSubmit={(token) => setBuyToken(token)}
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
                  value={formatAmount(buyAmount)}
                  className="border-none hover:bg-transparent!"
                  inputClassname="text-3xl px-0 text-right"
                />
                <div className="flex items-center justify-end gap-2">
                  <p className="text-muted-foreground mt-2 text-end text-xs">
                    {formatCurrency(buyAmount * (buyToken?.price ?? 0))}
                  </p>

                  {simulatedDiscrepancy !== 0 && (
                    <p className="text-muted-foreground/50 mt-2 text-end text-xs">
                      ({formatPercentage(simulatedDiscrepancy)})
                    </p>
                  )}
                </div>
              </div>
            )}
          </SwapWrapper>
        </div>

        {renderSwapButton()}

        {!!sellAmount && !!buyAmount && (
          <div className="flex justify-between">
            <div className="flex items-center gap-1 px-2">
              <p className="text-muted-foreground">Rate</p>
              <p>
                1 {isRateInverted ? buyToken?.denom : sellToken?.denom} ≈{" "}
                {formatAmount(displayRate, { precision: 12 })}{" "}
                {isRateInverted ? sellToken?.denom : buyToken?.denom}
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
              <p>{presets[activePreset].buy.slippage}%</p>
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
            solPrice={sellToken?.price ?? 0}
            onClose={() => setShowSettings(false)}
          />
        )}
      </div>

      {sellToken && buyToken && (
        <TokenPricesCard showSettings={showSettings} sellToken={sellToken} buyToken={buyToken} />
      )}
    </div>
  )
}

function SwapWrapper({
  children,
  activeWallets,
  amount,
  denom,
  title,
  setAmount,
}: {
  children: React.ReactNode
  activeWallets: string[]
  amount: number
  denom: string
  title: string
  setAmount?: (amount: number) => void
  isSimulating?: boolean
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
                  onClick={() => setAmount(amount / 2)}
                  className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                >
                  HALF
                </button>
                <button
                  onClick={() => setAmount(amount)}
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
