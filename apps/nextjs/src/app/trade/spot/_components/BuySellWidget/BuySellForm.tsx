import React, { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Banana, Fuel, HandCoins, Shield, ShieldOff, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"
import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"

import { PULSAR_SOL_ADDRESS, SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { Cell } from "~/components/tableCells"
import { Button, Image, Input, Separator, UnderlineTab } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import TabSwitchV2 from "../TabSwitchV2"
import WalletSelectionDropdown from "../WalletSelectionDropdown"
import { parseInputValue } from "./utils"

const filterTabs = ["Market", "Limit", "Adv."] as const
type FilterTab = (typeof filterTabs)[number]

const SOL_BUY_AMOUNTS = ["0.25", "0.5", "1", "2", "5", "10"]
const SELL_PERCENTAGES = ["10", "25", "50", "100"]

const BuySellForm = ({ token }: { token?: TokenInfo }) => {
  const [amount, setAmount] = useState<string>("")
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")

  const authToken = useAccountStore((s) => s.authToken)
  const { formatCurrency } = useCurrencyFormatter()

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)

  const batchSwapMutation = useMutation<unknown, Error, SwapArgs[]>({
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

  const { data: walletBalances } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: activeWallets,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const currentPreset = presets[activePreset][tradeType]

  const { amountInUSD, amountInTargetToken, targetTokenSymbol } = useMemo(() => {
    const inputAmount = Number(amount) || 0
    const tokenPrice = token?.stats.price ?? 0
    const solPrice = Object.values(walletBalances)[0]?.[PULSAR_SOL_ADDRESS]?.price ?? 0

    if (tradeType === "buy" && solPrice) {
      const usdValue = inputAmount * solPrice

      return {
        amountInUSD: usdValue,
        amountInTargetToken: usdValue / tokenPrice,
        targetTokenSymbol: token?.metadata.symbol,
      }
    }

    const usdValue = inputAmount * tokenPrice

    return {
      amountInUSD: usdValue,
      amountInTargetToken: usdValue / solPrice,
      targetTokenSymbol: "SOL",
    }
  }, [tradeType, amount, token, walletBalances])

  const sellTokenBalance = useMemo(() => {
    return Object.entries(walletBalances).reduce((acc, [_, entry]) => {
      return acc + Number(entry[token?.address ?? ""]?.balance ?? 0)
    }, 0)
  }, [walletBalances, token])

  const onBuy = () => {
    if (Number(amount) < 0.00001) {
      toast.info("Minimum buy amount is 0.00001 SOL")
      return
    }

    const invalidWallets: { address: string; error: string }[] = []

    const validWallets = activeWallets.filter((wallet) => {
      const walletBalance = walletBalances[wallet]

      if (!walletBalance) {
        throw new Error("wallet not found")
      }

      const inToken = walletBalance[PULSAR_SOL_ADDRESS]

      if (!inToken) {
        throw new Error("sol not found")
      }

      const balance = Number(inToken.balance)

      if (!balance) {
        invalidWallets.push({ address: wallet, error: "No Balance" })
        return false
      }

      if (balance < Number(amount)) {
        invalidWallets.push({ address: wallet, error: "Insufficient Balance" })
        return false
      }

      return true
    })

    invalidWallets.forEach((wallet) => toast.error(wallet.error))

    if (validWallets.length <= 0) return

    const args = validWallets.map((wallet) => ({
      wallet_address: wallet,
      amount: Number(amount),
      from_token: SOL_ADDRESS,
      to_token: token?.address ?? "",
      preset: currentPreset,
    }))

    batchSwapMutation.mutate(args)
  }

  const onSell = () => {
    if (!token) {
      throw new Error("token not found")
    }

    if (Number(amount) < 0) {
      toast.error("Enter a valid amount")
      return
    }

    const invalidWallets: { address: string; error: string }[] = []

    const validWallets = activeWallets.filter((wallet) => {
      const walletBalance = walletBalances[wallet]

      if (!walletBalance) {
        throw new Error("wallet not found")
      }

      const inToken = walletBalance[token.address]

      if (!inToken || !Number(inToken.balance)) {
        invalidWallets.push({ address: wallet, error: "No Balance" })
        return false
      }

      if (Number(inToken.balance) < Number(amount)) {
        invalidWallets.push({ address: wallet, error: "Insufficient Balance" })
        return false
      }

      return true
    })

    invalidWallets.forEach((wallet) => toast.error(wallet.error))

    if (validWallets.length <= 0) return

    const args = validWallets.map((wallet) => ({
      wallet_address: wallet,
      amount: Number(amount),
      from_token: token.address,
      to_token: SOL_ADDRESS,
      preset: currentPreset,
    }))

    batchSwapMutation.mutate(args)
  }

  const renderActionButton = () => {
    let noBalances = true
    let insufficientBalance = true

    const inTokenAddress = tradeType === "buy" ? PULSAR_SOL_ADDRESS : token?.address

    if (!inTokenAddress) {
      throw new Error("inToken not found")
    }

    // todo: review condition
    if (Object.keys(walletBalances).length === activeWallets.length) {
      activeWallets.forEach((wallet) => {
        const walletBalance = walletBalances[wallet]

        if (!walletBalance) {
          alert("wallet not found")
          return
        }

        const inToken = walletBalance[inTokenAddress]

        if (!inToken) return

        const balance = Number(inToken.balance)

        if (balance) {
          noBalances = false

          if (balance > Number(amount)) {
            insufficientBalance = false
          }
        }
      })
    }

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const message = insufficientBalance ? "Insufficient Balance" : noBalances ? "No Balances" : ""

    if (tradeType === "buy") {
      return (
        <Button className="w-full" variant="default" onClick={onBuy} disabled={message !== ""}>
          {message ? message : "Buy " + token?.metadata.symbol}
        </Button>
      )
    }

    return (
      <Button
        className="w-full text-black"
        variant="destructive"
        onClick={onSell}
        disabled={message !== ""}
      >
        {message ? message : "Sell " + token?.metadata.symbol}
      </Button>
    )
  }

  return (
    <>
      <div className="p-2">
        <TabSwitchV2
          role="buy-sell-tab-primary"
          activeTab={tradeType}
          onChange={setTradeType}
          className="bg-card border-none"
          tabs={[
            { label: "Buy", value: "buy" },
            { label: "Sell", value: "sell" },
          ]}
        />
      </div>

      <Separator />

      <div className="border-border flex items-center justify-between border-b">
        <UnderlineTab
          disabled
          activeTab={filterTab}
          onChange={setFilterTab}
          tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
        />

        <WalletSelectionDropdown />
      </div>

      <div className="px-3 pt-2">
        <div className="border-input bg-card flex flex-col gap-2 rounded-md border p-3">
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-xs">Amount</p>
            {tradeType === "sell" && (
              <div className="flex items-center gap-1">
                <Wallet className="stroke-muted-foreground size-3" />
                <p className="text-muted-foreground text-xs">
                  {sellTokenBalance} {token?.metadata.symbol}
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
              placeholder="0.00"
              onChange={(e) => setAmount(parseInputValue(e.target.value))}
              className="w-full border-none hover:bg-transparent!"
              inputClassname="text-2xl text-foreground font-medium px-0"
            />

            <Image
              alt={targetTokenSymbol}
              src={
                targetTokenSymbol === "SOL" ? (token?.metadata.image ?? undefined) : "/Solana.svg"
              }
              className="border-border size-5 shrink-0 rounded-full border"
            />
          </div>

          <div className="flex items-center justify-between opacity-50">
            <p className="text-muted-foreground text-xs">{formatCurrency(amountInUSD)}</p>
            <p className="text-muted-foreground text-xs">
              ≈ {formatAmount(amountInTargetToken, { precision: 2 })} {targetTokenSymbol}
            </p>
          </div>
        </div>

        <p className="text-muted-foreground mt-2 text-xs">
          1 {token?.metadata.symbol} ≈ {formatCurrency(token?.stats.price ?? 0)} (
          <Cell value={token?.stats.price_change["24h"]} percentage />)
        </p>

        <div
          className={cn("mb-8 grid gap-1.5 py-2", {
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
                      (Number(percentageValue) / 100) * Number(sellTokenBalance)
                    setAmount(isNaN(calculatedAmount) ? "0" : calculatedAmount.toString())
                  }}
                  variant="outline"
                >
                  {percentageValue}%
                </Button>
              ))}
        </div>

        {renderActionButton()}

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
