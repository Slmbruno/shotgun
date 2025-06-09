"use client"

import React, { useEffect, useMemo, useState } from "react"
import { ArrowRightLeft, ArrowUpDown, Rocket, Wallet } from "lucide-react"

import { useTokenData } from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"
import { useBalancesQuery, useSimulateSwapMutation } from "@shotgun/hooks/swap"

import TokenSelectDialog from "~/app/swap/_components/TokenSelectDialog"
import Loader from "~/components/Loader"
import MainTab from "~/components/MainTab"
import { Button, Input, Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import SwapSettingsDialog from "./SwapSettingsDialog"
import WalletSelectDropdown from "./WalletSelectDropdown"

const SwitchButton = ({ onClick }: { onClick: () => void }) => (
  <div className="absolute-center">
    <button
      onClick={onClick}
      className="bg-background grid size-8 shrink-0 place-content-center rounded-full border border-white/5 hover:bg-white/10"
    >
      <ArrowUpDown className="stroke-text-secondary size-4" />
    </button>
  </div>
)

const Swap = () => {
  const [tab, setTab] = useState("auto")
  const [buyAmount, setBuyAmount] = useState(0)
  const [sellAmount, setSellAmount] = useState<number | undefined>()
  const [isRateInverted, setIsRateInverted] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [isValidSwap, setIsValidSwap] = useState<string>("")

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [swapWallet, setSwapWallet] = useState<string>(primaryWallet ?? "")

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const presets = useSettingsStore((s) => s.swap.presets)
  const activePreset = useSettingsStore((s) => s.swap.selectedPreset)

  const { formatCurrency } = useCurrencyFormatter()

  // const swapMutation = useSwapMutation(apiBaseUrl)
  const simulateSwapMutation = useSimulateSwapMutation(apiBaseUrl)
  const { data: walletBalances } = useBalancesQuery(apiBaseUrl, swapWallet)

  const { tokenData, sellToken, buyToken, tokenPrices, setSellToken, setBuyToken } =
    useTokenData(walletBalances)

  const displayRate = useMemo(() => {
    if (!sellToken || !buyToken) return 0

    const rate = sellToken.price / buyToken.price

    return isRateInverted ? 1 / rate : rate
  }, [sellToken, buyToken, isRateInverted])

  useEffect(() => {
    setIsLoading(true)

    if (!sellToken || !buyToken) {
      setIsValidSwap("Please select a token")
      setIsLoading(false)
      return
    }

    if (sellAmount) {
      const sellAmountUSD = sellAmount * sellToken.price
      const calculatedBuyAmount = sellAmountUSD / buyToken.price
      setBuyAmount(calculatedBuyAmount)
    }

    if (sellAmount && sellAmount > sellToken.amount) {
      setIsValidSwap(`Insufficent ${sellToken.denom} funds`)
    } else {
      setIsValidSwap("valid")
    }

    setIsLoading(false)
  }, [sellAmount, sellToken, buyToken])

  const onSubmit = () => {
    if (!sellAmount || !sellToken || !buyToken) {
      alert("Please enter a valid amount")
      return
    }

    const args = {
      wallet_address: swapWallet,
      amount: sellAmount,
      from_token:
        sellToken.address !== ""
          ? sellToken.address
          : "So11111111111111111111111111111111111111112",
      to_token: buyToken.address,
      slippage: presets[activePreset].slippage,
    }

    simulateSwapMutation.mutate(args)
    // swapMutation.mutate(args)
  }

  return (
    <>
      <div className="w-full max-w-lg rounded-xs bg-white/5 p-4">
        <div className="mb-3 flex items-start justify-between">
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

            {tab === "manual" && <SwapSettingsDialog tokenPrices={tokenPrices?.prices ?? {}} />}
          </div>

          <WalletSelectDropdown wallet={swapWallet} setSelectedWallet={setSwapWallet} />
        </div>

        <div className="relative mb-4 flex flex-col gap-2">
          {sellToken && buyToken && (
            <section className="rounded-md bg-white/[0.02] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="font font-semibold">Selling</p>

                {activeWallets.length > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Wallet className="stroke-muted-foreground size-3" />
                      <p className="text-muted-foreground">
                        {sellToken.amount} {sellToken.denom}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSellAmount(sellToken.amount / 2)}
                        className="rounded-md bg-white/[0.04] px-2 py-1 hover:bg-white/10"
                      >
                        HALF
                      </button>
                      <button
                        onClick={() => setSellAmount(sellToken.amount)}
                        className="rounded-md bg-white/[0.04] px-2 py-1 hover:bg-white/10"
                      >
                        MAX
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <TokenSelectDialog
                  pairToken={buyToken}
                  switchTokens={() => {
                    setBuyToken(sellToken)
                    setSellToken(buyToken)
                  }}
                  tokenData={tokenData}
                  tokenPrices={tokenPrices?.prices ?? {}}
                  walletBalances={walletBalances?.balances ?? {}}
                  token={sellToken}
                  onSubmit={(token) => setSellToken(token)}
                />

                <div>
                  <Input
                    type="number"
                    min={0}
                    max={sellToken.amount}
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
                    {formatCurrency(sellAmount ? sellAmount * sellToken.price : 0)}
                  </p>
                </div>
              </div>
            </section>
          )}

          <SwitchButton
            onClick={() => {
              setBuyToken(sellToken)
              setSellToken(buyToken)
            }}
          />

          {buyToken && sellToken && (
            <section className="rounded-md bg-white/[0.02] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-semibold">Buying</p>

                {activeWallets.length > 0 && (
                  <div className="flex h-7 items-center gap-1">
                    <Wallet className="stroke-muted-foreground size-3" />
                    <p className="text-muted-foreground">
                      {buyToken.amount} {buyToken.denom}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <TokenSelectDialog
                  pairToken={sellToken}
                  switchTokens={() => {
                    setBuyToken(sellToken)
                    setSellToken(buyToken)
                  }}
                  tokenData={tokenData}
                  tokenPrices={tokenPrices?.prices ?? {}}
                  walletBalances={walletBalances?.balances ?? {}}
                  token={buyToken}
                  onSubmit={(token) => setBuyToken(token)}
                />

                <div>
                  <Input
                    disabled
                    className="border-none hover:bg-transparent!"
                    inputClassname="text-3xl px-0 text-right"
                    value={formatAmount(buyAmount)}
                    onChange={(e) => setBuyAmount(Number(e.target.value))}
                  />

                  <p className="text-muted-foreground mt-2 text-end text-xs">
                    {formatCurrency(buyAmount * buyToken.price)}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        <Button
          className="w-full gap-2"
          disabled={true /* isValidSwap !== "valid" */}
          onClick={onSubmit}
        >
          {isLoading ? <Loader size={16} /> : <Rocket size={16} />}
          {isLoading ? "Loading..." : isValidSwap === "valid" ? "Swap" : isValidSwap}
        </Button>

        <div className="mt-3">
          <Separator className="my-2" />

          <div className="flex justify-between p-2">
            <div className="flex items-center gap-1">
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
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground">Max slippage</p>
              <p>{presets[activePreset].slippage}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-between p-4">
        {sellToken && (
          <div className="flex items-center gap-1">
            <p>{sellToken.denom}</p>
            <p>≈ {formatCurrency(sellToken.price)}</p>

            {sellToken.priceChange ? (
              <p className={cn(sellToken.priceChange > 0 ? "text-positive" : "text-destructive")}>
                ({formatPercentage(sellToken.priceChange)})
              </p>
            ) : (
              <p className="text-muted-foreground">-- / --</p>
            )}
          </div>
        )}

        {buyToken && (
          <div className="flex items-center gap-1">
            <p>{buyToken.denom}</p>
            <p>≈ {formatCurrency(buyToken.price)}</p>

            {buyToken.priceChange ? (
              <p className={cn(buyToken.priceChange > 0 ? "text-positive" : "text-destructive")}>
                ({formatPercentage(buyToken.priceChange)})
              </p>
            ) : (
              <p className="text-muted-foreground">-- / --</p>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default Swap
