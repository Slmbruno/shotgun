import React, { useMemo, useState } from "react"
import { Banana, Fuel, HandCoins, Info, Shield, ShieldOff, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useBatchSwapMutation, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"
import { TokenInfo } from "node_modules/@shotgun/hooks/src/trade/useGetTokenInfo"

import { PULSAR_SOL_ADDRESS, SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { successToaster, swappingToaster } from "~/app/trending/_components/TokensTable/BuyCell"
import { Cell } from "~/components/tableCells"
import {
  Button,
  Checkbox,
  Image,
  Input,
  Separator,
  Switch,
  TabSwitch,
  UnderlineTab,
} from "~/components/ui"
import { Label } from "~/components/ui/Label"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { TPresetKey, TradingPreset, TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import WalletSelectionDropdown from "./WalletSelectionDropdown"

const filterTabs = ["Market", "Limit", "Adv."] as const
type FilterTab = (typeof filterTabs)[number]

const SOL_BUY_AMOUNTS = [0.25, 0.5, 1, 2, 5, 10]
const SELL_PERCENTAGES = [10, 25, 50, 100]

const BuySellForm = ({ token }: { token?: TokenInfo }) => {
  const [amount, setAmount] = useState<string>("")
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [tradeType, setTradeType] = useState("buy")

  const { formatCurrency } = useCurrencyFormatter()

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)
  const batchSwapMutation = useBatchSwapMutation(executionApiBaseUrl)

  const { data: walletBalances } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: activeWallets,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const currentPreset =
    tradeType === "buy" ? presets[activePreset].buyPreset : presets[activePreset].sellPreset

  const batchBalances = useMemo(() => {
    return walletBalances.map((entry) => {
      if (!entry) return

      return entry[PULSAR_SOL_ADDRESS]?.balance ?? 0
    })
  }, [walletBalances])

  const { amountInUSD, amountInTargetToken, targetTokenSymbol } = useMemo(() => {
    const inputAmount = Number(amount) || 0
    const tokenPrice = token?.stats.price ?? 0
    const solPrice = walletBalances[0]?.[PULSAR_SOL_ADDRESS]?.price ?? 0

    if (tradeType === "buy") {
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

  console.log("walletBalances", walletBalances[0]?.[token?.address ?? ""])
  const sellTokenBalance = useMemo(() => {
    return walletBalances.reduce((acc, entry) => {
      if (!entry) return acc

      return acc + Number(entry[token?.address ?? ""]?.balance ?? 0)
    }, 0)
  }, [walletBalances, token])

  const onBuy = () => {
    const args = activeWallets.map((wallet) => ({
      wallet_address: wallet,
      amount: Number(amount) * 10 ** 9 || 0,
      from_token: SOL_ADDRESS,
      to_token: token?.address ?? "",
      preset: currentPreset,
    }))

    swappingToaster()

    batchSwapMutation.mutate(args, {
      onError: () => {
        toast.error("Swap failed")
      },
      onSuccess: (data) => {
        successToaster(data)
      },
    })
  }

  const onSell = () => {
    console.log("onSell")
  }

  const renderActionButton = () => {
    let disabled = false
    let message = ""

    if (tradeType === "buy") {
      // TODO: check if sol balance is enough in every wallet, not only on the primary wallet
      if (batchBalances.every((b) => Number(amount) > Number(b))) {
        disabled = true
        message = "Insufficient Balance"
      }

      return (
        <Button className="w-full" variant="default" onClick={onBuy} disabled={disabled}>
          {message ? message : "Buy " + token?.metadata.symbol}
        </Button>
      )
    }

    if (batchBalances.every((b) => Number(amount) > Number(b))) {
      disabled = true
      message = "Insufficient Balance"
    }

    return (
      <Button
        className="w-full text-black"
        variant="destructive"
        onClick={onSell}
        disabled={disabled}
      >
        {message ? message : "Sell " + token?.metadata.symbol}
      </Button>
    )
  }

  return (
    <>
      <div className="p-2">
        <TabSwitch
          role="buy-sell-tab-primary"
          activeTab={tradeType}
          variant="buy-sell"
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
              type="number"
              min={0}
              value={amount || ""}
              onChange={(e) => {
                setAmount(e.target.value || "")
              }}
              placeholder="0.00"
              step={0.0000000001}
              className="w-full border-none hover:bg-transparent!"
              inputClassname="text-2xl text-foreground font-medium px-0 "
            />

            <Image
              alt={targetTokenSymbol}
              src={
                targetTokenSymbol === "SOL" ? "/Solana.svg" : (token?.metadata.image ?? undefined)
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
                <Button
                  key={amountValue}
                  variant="outline"
                  onClick={() => setAmount(amountValue.toString())}
                >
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
                    const calculatedAmount = (percentageValue / 100) * sellTokenBalance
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

const PresetSettings = () => {
  const [presetType, setPresetType] = useState("buy")
  const [showPresetSettings, setShowPresetSettings] = useState(false)

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const { updateTPreset, setTPreset } = useSettingsStore((s) => s.actions)

  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)
  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>(presets)

  const currentPreset =
    presetType === "buy"
      ? presetStates[activePreset].buyPreset
      : presetStates[activePreset].sellPreset

  const { data: recommendedFeeData } = useGetRecommendedFeeQuery(executionApiBaseUrl)
  const recommendedFee = useMemo(() => {
    return recommendedFeeData?.recommended_medium_fee
      ? recommendedFeeData.recommended_medium_fee / 10 ** 9
      : undefined
  }, [recommendedFeeData])

  const handleValueChange = (
    key: keyof TradingPresetSettings,
    value: TradingPresetSettings[keyof TradingPresetSettings]
  ) => {
    let newPreset = presetStates[selectedPreset]

    if (presetType === "buy") {
      newPreset = {
        ...newPreset,
        buyPreset: {
          ...newPreset.buyPreset,
          [key]: value,
        },
      }
    } else {
      newPreset = {
        ...newPreset,
        sellPreset: {
          ...newPreset.sellPreset,
          [key]: value,
        },
      }
    }

    setPresetStates((prev) => ({ ...prev, [selectedPreset]: newPreset }))
    updateTPreset(selectedPreset, newPreset)
  }

  // const { data: solTokenData } = useGetTokenPriceQuery(executionApiBaseUrl, SOL_ADDRESS)

  return (
    <>
      <div className="p-3">
        <TabSwitch
          role="preset-tab"
          activeTab={activePreset}
          onChange={(value) => {
            setTPreset(value)
            setSelectedPreset(value)
            setShowPresetSettings(value !== activePreset)
          }}
          tabs={[
            { label: "Preset 1", value: TPresetKey.P1 },
            { label: "Preset 2", value: TPresetKey.P2 },
            { label: "Preset 3", value: TPresetKey.P3 },
          ]}
        />
      </div>

      {showPresetSettings && (
        <>
          <div className="px-3">
            <TabSwitch
              role="buy-sell-tab-secondary"
              activeTab={presetType}
              variant="buy-sell"
              onChange={setPresetType}
              tabs={[
                { label: "Buy", value: "buy" },
                { label: "Sell", value: "sell" },
              ]}
            />
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col gap-4 px-3 pb-2">
            <div className="flex gap-3">
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
                  <Fuel size={12} />
                  Priority Fee
                </p>
                <Input
                  disabled={currentPreset.autoFee}
                  type="number"
                  suffix={
                    <Image
                      src="/Solana.svg"
                      className="shrink-0"
                      width={16}
                      height={16}
                      alt="Solana"
                    />
                  }
                  value={currentPreset.autoFee ? (recommendedFee ?? "") : currentPreset.prioFee}
                  onChange={(e) =>
                    handleValueChange("prioFee", e.target.value === "" ? 0 : Number(e.target.value))
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
                  <HandCoins size={12} />
                  Bribe
                </p>
                <Input
                  type="number"
                  suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
                  value={currentPreset.bribe || ""}
                  onChange={(e) =>
                    handleValueChange("bribe", e.target.value === "" ? 0 : Number(e.target.value))
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
                  <Banana size={12} />
                  Slippage
                </p>
                <Input
                  type="number"
                  value={currentPreset.slippage || ""}
                  suffix="%"
                  onChange={(e) =>
                    handleValueChange(
                      "slippage",
                      e.target.value === "" ? 0 : Number(e.target.value)
                    )
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-5">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={currentPreset.autoFee}
                  onCheckedChange={(checked) =>
                    handleValueChange("autoFee", checked === "indeterminate" ? false : checked)
                  }
                />
                <Label className="whitespace-nowrap">Auto Fee</Label>
              </div>

              <Input
                type="number"
                placeholder="Max Fee"
                disabled={!currentPreset.autoFee}
                value={currentPreset.maxFee ?? ""}
                suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
                onChange={(e) =>
                  handleValueChange(
                    "maxFee",
                    e.target.value === "" ? undefined : Number(e.target.value)
                  )
                }
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground flex items-center gap-1 whitespace-nowrap">
                <ShieldOff className="size-3 shrink-0" />
                MEV Protection
                <Info className="size-3 shrink-0" />
              </p>

              <Switch
                checked={currentPreset.antiMEV}
                onCheckedChange={(checked) => handleValueChange("antiMEV", checked)}
              />
            </div>
          </div>
        </>
      )}
    </>
  )
}

const BuySellWidget = ({ token }: { token?: TokenInfo }) => {
  return (
    <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
      <BuySellForm token={token} />

      <Separator />

      <PresetSettings />
    </div>
  )
}
export default BuySellWidget
