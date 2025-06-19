"use client"

import { useEffect, useMemo, useState } from "react"
import {
  BananaIcon,
  ChefHat,
  ChevronDown,
  File,
  Flame,
  Fuel,
  Globe,
  HandCoins,
  Info,
  Origami,
  Pill,
  Search,
  Settings2,
  Share,
  Share2,
  Shield,
  ShieldOff,
  Star,
  Store,
  Telescope,
  UserRoundCheck,
  UsersRound,
  Wallet,
} from "lucide-react"
import { TPresetKey, TradingPreset } from "node_modules/@shotgun/zustand/src/useSettingsStore"
import { parseAsString, useQueryState } from "nuqs"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"
import { useBatchSwapMutation, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"
import { useGetTokenInfo } from "@shotgun/hooks/trade"

import { StockChart } from "../_components"
import {
  Button,
  Checkbox,
  Image,
  Input,
  Separator,
  Switch,
  TabSwitch,
} from "../../../components/ui"
import UnderlineTab from "../../../components/ui/UnderlineTab"
import AllTradesTable from "./_components/AllTradesTable"
import DevTokensTable from "./_components/DevTokensTable"
import TopHoldersTable from "./_components/TopHoldersTable"
import TopTradersTable from "./_components/TopTradersTable"
import YourHoldingsTable from "./_components/YourHoldingsTable"
import { SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { successToaster, swappingToaster } from "~/app/trending/_components/TokensTable/BuyCell"
import MainTab from "~/components/MainTab"
import { Cell } from "~/components/tableCells"
import CopyButton from "~/components/ui/CopyButton"
import { Label } from "~/components/ui/Label"
import { TableWrapper } from "~/components/ui/Table"

import { getTimeDifference } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"

const tableTabs = [
  "All Trades",
  "Your Holdings",
  "Top Holders",
  "Top Traders",
  "Dev Tokens",
] as const
type TableTab = (typeof tableTabs)[number]

const actionTabs = ["Buy", "Sell"] as const
type ActionTab = (typeof actionTabs)[number]

const filterTabs = ["Market", "Limit", "Adv."] as const
type FilterTab = (typeof filterTabs)[number]

const SOL_BUY_AMOUNTS = [0.25, 0.5, 1, 2, 5, 10]

function Trade() {
  const [tokenAddress, _] = useQueryState(
    "token",
    parseAsString.withDefault("5DkLaee4Ctm9v8bka1zGeuPUTbngZaznZsc1t3L4pump")
  )
  const [showPresetSettings, setShowPresetSettings] = useState(false)
  const [amount, setAmount] = useState(0)
  const [filterTab, setFilterTab] = useState<FilterTab>("Market")
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("All Trades")
  const [activeActionTab, setActiveActionTab] = useState<ActionTab>("Buy")
  const [activeTab, setActiveTab] = useState("buy")
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { updateTPreset, setTPreset } = useSettingsStore((s) => s.actions)

  const { data: recommendedFeeData } = useGetRecommendedFeeQuery(executionApiBaseUrl)

  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)

  const { formatCurrency } = useCurrencyFormatter()
  const recommendedFee = useMemo(() => {
    return recommendedFeeData?.recommended_medium_fee
      ? recommendedFeeData.recommended_medium_fee / 10 ** 9
      : undefined
  }, [recommendedFeeData])
  const presets = useSettingsStore((s) => s.trading.presets)

  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>({
    P1: presets.P1,
    P2: presets.P2,
    P3: presets.P3,
  })

  const batchSwapMutation = useBatchSwapMutation(executionApiBaseUrl)

  const { data: token } = useGetTokenInfo(solanaApiBaseUrl, {
    token: tokenAddress,
    timeframe: "1m",
  })
  const currentPreset = presetStates[activePreset]

  useEffect(() => {
    Object.entries(presetStates).forEach(([_, presetValue]) => {
      updateTPreset(presetValue)
    })
  }, [presetStates, updateTPreset])

  const handleValueChange = (
    key: keyof TradingPreset,
    value: TradingPreset[keyof TradingPreset]
  ) => {
    setPresetStates((prev) => ({
      ...prev,
      [selectedPreset]: {
        ...prev[selectedPreset],
        [key]: value,
      },
    }))
  }
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const onBuy = () => {
    console.log("onBuy")
    const args = activeWallets.map((wallet) => ({
      wallet_address: wallet,
      amount,
      from_token: SOL_ADDRESS,
      to_token: tokenAddress,
      slippage: presets[activePreset].slippage,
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
  const portfolioQuery = useSpotPortfolioQuery(solanaApiBaseUrl, primaryWallet ?? "")

  const { data: walletBalances } = useGetSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      address: primaryWallet ?? "",
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const { holdings } = useMemo(() => {
    if (!portfolioQuery.data?.tokens) return { tokenData: [], holdings: [] }

    const tokenData = Object.entries(portfolioQuery.data.tokens)
      .map(([address, token]) => {
        const pulsarData = walletBalances?.[address]

        if (!pulsarData)
          return {
            ...token,
            address,
            token: undefined,
            price: undefined,
            balance: undefined,
            balanceValue: undefined,
          }

        return {
          ...token,
          address,
          token: pulsarData.metadata,
          price: pulsarData.price,
          balance: Number(pulsarData.balance),
          balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
        }
      })
      .sort((a, b) => b.realized - a.realized)

    const holdings = tokenData
      .filter((t) => t.balanceValue && t.balanceValue > 0)
      .sort((a, b) => (b.balanceValue || 0) - (a.balanceValue || 0))

    return { tokenData, holdings }
  }, [portfolioQuery.data?.tokens, walletBalances])

  const renderTable = () => {
    switch (activeTableTab) {
      case "All Trades":
        return <AllTradesTable address={tokenAddress} />
      case "Your Holdings":
        return <YourHoldingsTable data={holdings} isLoading={false} />
      case "Top Holders":
        return <TopHoldersTable address={tokenAddress} />
      case "Top Traders":
        return <TopTradersTable address={tokenAddress} tokenData={token} />
      case "Dev Tokens":
        return <DevTokensTable deployerAddress={"3rbdpAbmFWVwZaWnCNGBwdUB8WppoQDTsvkUTw3NTpnh"} />
      default:
        return (
          <div className="text-muted-foreground grid size-full place-content-center">
            Unavailable
          </div>
        )
    }
  }

  return (
    <div className="grid size-full grid-cols-16 gap-1 p-1">
      <section id="left" className="col-span-12 flex min-h-0 flex-1 flex-col gap-1">
        <div className="border-border bg-card flex items-center justify-between rounded-md border px-4 py-3">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2.5">
              <Image
                src={token?.metadata.image ?? undefined}
                alt=""
                width={40}
                height={40}
                className="border-border rounded-full border"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-base font-medium">{token?.metadata.symbol}</p>
                  <p className="text-muted-foreground text-xs">{token?.metadata.name}</p>
                  <CopyButton text={tokenAddress} />
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-positive-foreground">
                    {getTimeDifference(Number(token?.metadata.created_time))}
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      target="_blank"
                      rel="noopener,noreferer"
                      href={`https://pump.fun/coin/${tokenAddress}`}
                    >
                      <Pill className="stroke-muted-foreground size-3" />
                    </a>
                    {token?.metadata.twitter && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.twitter}>
                        <Image
                          src="/X.svg"
                          alt=""
                          width={16}
                          height={16}
                          className="stroke-muted-foreground size-3"
                        />
                      </a>
                    )}
                    {token?.metadata.telegram && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.telegram}>
                        <Telescope className="stroke-muted-foreground size-3" />
                      </a>
                    )}
                    {token?.metadata.website && (
                      <a target="_blank" rel="noopener,noreferer" href={token.metadata.website}>
                        <Globe className="stroke-muted-foreground size-3" />
                      </a>
                    )}

                    <a
                      target="_blank"
                      rel="noopener,noreferer"
                      className="text-muted-foreground! flex items-center text-xs"
                      href={`https://x.com/search?q=${tokenAddress}&src=typed_query&f=live`}
                    >
                      <Search className="size-3" /> CA
                    </a>
                  </div>
                </div>
              </div>

              <Button variant="ghost" size="icon">
                <ChevronDown className="size-6" />
              </Button>
            </div>

            <div className="flex gap-5">
              <div>
                <p className="text-muted-foreground text-xs">MCap</p>
                <p className="font-medium">
                  {formatCurrency(token?.pool.market_cap, { abbreviate: true })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Price</p>
                <p className="font-medium">
                  {formatCurrency(token?.stats.price, { abbreviate: true, precision: 2 })}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Liquidity</p>
                <p className="text-destructive-light font-medium">
                  {formatCurrency(token?.pool.liquidity, { abbreviate: true })}
                </p>
              </div>
              <div>
                <p className="text-destructive text-xs">Supply</p>
                <p className="text-destructive font-medium">
                  {formatCurrency(token?.pool.volume, { abbreviate: true })}
                </p>
              </div>
            </div>

            <p className="text-primary flex items-center gap-2 p-2.5 font-medium">
              <Share className="size-4" />
              Share PnL
            </p>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon">
              <Share2 className="stroke-muted-foreground size-6" />
            </Button>
            <Button variant="ghost" size="icon">
              <Star className="stroke-muted-foreground size-6" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings2 className="stroke-muted-foreground size-6" />
            </Button>
          </div>
        </div>

        <div className="bg-card border-border flex h-[60%] flex-col rounded-md border p-1">
          <StockChart />
        </div>

        <TableWrapper className="flex min-h-0 flex-1 flex-col">
          <div className="border-border border-b">
            <MainTab
              role="perps-trader-tab"
              className="scrollbar-hide w-full overflow-scroll lg:w-fit"
              activeTab={activeTableTab}
              onChange={(tab) => setActiveTableTab(tab)}
              tabs={tableTabs.map((tab) => ({ value: tab, label: tab }))}
            />
          </div>

          {renderTable()}
        </TableWrapper>
      </section>

      <section id="right" className="col-span-4 flex min-h-0 flex-1 flex-col gap-1">
        <div className="bg-card border-border grid grid-cols-4 rounded-md border p-3"></div>

        <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
          <div className="p-2">
            <TabSwitch
              activeTab={activeActionTab}
              onChange={setActiveActionTab}
              tabs={actionTabs.map((tab) => ({ value: tab, label: tab }))}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <UnderlineTab
              activeTab={filterTab}
              onChange={setFilterTab}
              tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
            />

            <div className="flex items-center gap-2">
              <Wallet size={16} />
              <p className="text-muted-foreground">2 SOL</p>
            </div>
          </div>

          <div className="px-3 py-2">
            <div className="border-input bg-card flex flex-col gap-2 rounded-md border p-3">
              <p className="text-muted-foreground text-xs">Amount</p>
              <Input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="0.00"
                step={0.0000000001}
                className="border-none hover:bg-transparent!"
                inputClassname="text-2xl font-medium px-0 "
              />
              <div className="flex items-center justify-between opacity-50">
                <p className="text-muted-foreground text-xs">{formatCurrency(222322)}</p>
                <p className="text-muted-foreground text-xs">
                  ≈ {formatAmount(223424)} {token?.metadata.symbol}
                </p>
              </div>
            </div>

            <p className="text-muted-foreground mt-2 text-xs">
              1 {token?.metadata.symbol} ≈ {formatCurrency(202.32)} (<Cell value={23} percentage />)
            </p>

            <div className="mb-8 grid grid-cols-3 gap-1.5 py-2">
              {SOL_BUY_AMOUNTS.map((amount) => (
                <Button key={amount} variant="outline">
                  <Image
                    src="/Solana.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="border-border size-4 shrink-0 rounded-full border"
                  />
                  {amount}
                </Button>
              ))}
            </div>

            <Button className="w-full" onClick={onBuy}>
              BUY {token?.metadata.symbol}
            </Button>

            <div className="flex items-center justify-center gap-2 py-2">
              <div className="text-muted-foreground flex items-center gap-1">
                <BananaIcon className="size-3 opacity-50" />
                {formatPercentage(presets[activePreset].slippage)}
              </div>
              <Separator orientation="vertical" />
              <div className="text-muted-foreground flex items-center gap-1">
                <Fuel className="size-3 opacity-50" />
                {formatAmount(presets[activePreset].prioFee, { precision: 2 })}
              </div>
              <Separator orientation="vertical" />
              <div className="text-muted-foreground flex items-center gap-1">
                <HandCoins className="size-3 opacity-50" />
                {formatAmount(presets[activePreset].bribe, { precision: 2 })}
              </div>
              <Separator orientation="vertical" />
              <div className="text-muted-foreground flex items-center gap-1">
                {presets[activePreset].antiMEV ? (
                  <Shield className="size-3 opacity-50" />
                ) : (
                  <ShieldOff className="size-3 opacity-50" />
                )}

                {presets[activePreset].antiMEV ? "On" : "Off"}
              </div>
            </div>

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

            {showPresetSettings && (
              <>
                <TabSwitch
                  role="buy-sell-tab"
                  activeTab={activeTab}
                  variant="buy-sell"
                  onChange={setActiveTab}
                  className="mt-4"
                  tabs={[
                    { label: "Buy", value: "buy" },
                    { label: "Sell", value: "sell" },
                  ]}
                />

                <Separator className="my-4" />

                <div className="flex flex-col gap-4">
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
                        value={currentPreset.autoFee ? recommendedFee : currentPreset.prioFee}
                        onChange={(e) => handleValueChange("prioFee", Number(e.target.value))}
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
                        value={currentPreset.bribe}
                        onChange={(e) => handleValueChange("bribe", Number(e.target.value))}
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <p className="text-muted-foreground flex items-center gap-1 text-xs">
                        <BananaIcon size={12} />
                        Slippage
                      </p>
                      <Input
                        type="number"
                        value={currentPreset.slippage}
                        suffix="%"
                        onChange={(e) => handleValueChange("slippage", Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={currentPreset.autoFee}
                        onCheckedChange={(checked) =>
                          handleValueChange(
                            "autoFee",
                            checked === "indeterminate" ? false : checked
                          )
                        }
                      />
                      <Label className="whitespace-nowrap">Auto Fee</Label>
                    </div>

                    <Input
                      type="number"
                      placeholder="Max Fee"
                      disabled={!currentPreset.autoFee}
                      value={currentPreset.maxFee}
                      suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
                      onChange={(e) =>
                        handleValueChange(
                          "maxFee",
                          e.target.value === "" ? undefined : Number(e.target.value)
                        )
                      }
                    />

                    <div className="flex items-center gap-2">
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
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-card border-border flex flex-col gap-4 rounded-md border p-3">
          <p className="px-3 py-2">Volume Insights</p>

          <div className="grid grid-cols-4 gap-2">
            <button className="border-border rounded-md border p-1.5 text-center">
              <p className="text-xs">5m</p>
              <Cell value={token?.stats.price_change["5m"]} percentage className="font-medium" />
            </button>
            <button className="border-border rounded-md border p-1.5 text-center">
              <p className="text-xs">1h</p>
              <Cell value={token?.stats.price_change["1h"]} percentage className="font-medium" />
            </button>
            <button className="border-border rounded-md border p-1.5 text-center">
              <p className="text-xs">6h</p>
              <Cell value={token?.stats.price_change["6h"]} percentage className="font-medium" />
            </button>
            <button className="border-border rounded-md border p-1.5 text-center">
              <p className="text-xs">24h</p>
              <Cell value={token?.stats.price_change["24h"]} percentage className="font-medium" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-4">
              <div>
                <p>Vol</p>
                <Cell value={token?.pool.volume} />
              </div>
              <div>
                <p>Buys</p>
              </div>
              <div>
                <p>Sells</p>
              </div>
              <div>
                <p>Net Vol</p>
              </div>
            </div>
            <div className="bg-destructive h-1 w-full rounded-full"></div>
          </div>
        </div>

        <div className="bg-card border-border col-span-4 flex flex-col rounded-md border">
          <p className="text-destructive px-3 py-2">Your {token?.metadata.symbol} Stats</p>

          <div className="grid grid-cols-2 p-3">
            <p className="text-muted-foreground">
              Bought <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              Holdings <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              Sold <Cell value={0} />
            </p>
            <p className="text-muted-foreground">
              PnL <Cell value={0} /> (<Cell value={0} percentage />)
            </p>
          </div>
        </div>

        <div className="bg-card border-border col-span-4 flex flex-col rounded-md border p-3">
          <p className="">Token Info</p>

          <div className="grid grid-cols-3 gap-4 py-3">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <UserRoundCheck className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.top_10)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Top 10 H.</p>
            </div>

            <div className="text-destructive flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <ChefHat className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.dev_info)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Dev H.</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <UsersRound className="size-3" />
                <p className="font-medium">
                  {formatAmount(token?.stats.holders, { abbreviate: true })}
                </p>
              </div>
              <p className="text-muted-foreground text-xs">Holders</p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <Flame className="size-3" />
                <p className="font-medium">{formatPercentage(token?.pool.burnt)}</p>
              </div>
              <p className="text-muted-foreground text-xs">LP Burned</p>
            </div>

            <div className="text-destructive flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <Store className="size-3" />
                <p className="font-medium">{formatPercentage(0)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Dex Paid</p>
            </div>

            <div className="text-destructive flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <Origami className="size-3" />
                <p className="font-medium">{formatPercentage(0)}</p>
              </div>
              <p className="text-muted-foreground text-xs">Migrated</p>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="bg-card border-border text-muted-foreground flex items-center justify-between truncate rounded-md border px-2.5 py-1 whitespace-nowrap">
            <div className="flex items-center gap-1">
              <File className="size-3" />
              <p>CA: {tokenAddress.slice(0, 26)}...</p>
            </div>
            <CopyButton text={tokenAddress} />
          </div>
        </div>
      </section>
    </div>
  )
}

export default Trade
