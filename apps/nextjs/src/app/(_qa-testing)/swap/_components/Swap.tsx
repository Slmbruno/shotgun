"use client"

import React, { useState } from "react"
import {
  ArrowRightLeft,
  ArrowUpDown,
  ChevronUp,
  Info,
  RefreshCcw,
  Rocket,
  Wallet,
} from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { ConnectWalletDialog } from "../../proposals/_components/Modals"
import TokenSelectDialog, { BuyToken } from "~/app/(traders)/_components/TokenSelectDialog"
import MainTab from "~/components/MainTab"
import { Button, Input, Separator } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import SwapSettingsDialog from "./SwapSettingsDialog"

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
  const [sellToken, setSellToken] = useState<BuyToken>({
    denom: "SOL",
    maket: "Solana",
    address: "Sol1111111111111112",
    amount: 0,
    usd_value: 1345.23,
    image: "https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756",
  })
  const [buyToken, setBuyToken] = useState<BuyToken>({
    denom: "USDC",
    maket: "USDC COIN",
    address: "efIJDOSNVIUENAWKL",
    amount: 187.9414,
    usd_value: 1345.23,
    image: "https://assets.coingecko.com/coins/images/6319/standard/usdc.png?1696506694",
  })
  const [tab, setTab] = useState("auto")
  const [showSwapDetails, setShowSwapDetails] = useState(false)
  const [buyAmount, setBuyAmount] = useState(0)
  const [sellAmount, setSellAmount] = useState(0)

  const { formatCurrency } = useCurrencyFormatter()

  const activeWallet = useAccountStore((s) => s.activeWallet)

  const switchTokens = () => {
    setBuyToken(sellToken)
    setSellToken(buyToken)
  }

  return (
    <div className="w-full max-w-lg rounded-xs bg-white/5 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <MainTab
            activeTab={tab}
            className="mb-3 w-fit"
            onChange={(val) => setTab(val)}
            tabs={[
              { label: "Auto", value: "auto" },
              { label: "Manual", value: "manual" },
            ]}
          />

          {tab === "manual" && <SwapSettingsDialog />}
        </div>

        <button className="mr-8 p-1.5">
          <RefreshCcw className="stroke-muted-foreground size-4" />
        </button>
      </div>

      <div className="relative mb-4 flex flex-col gap-2">
        <section className="rounded-md bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font font-semibold">Selling</p>

            {activeWallet && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Wallet className="stroke-muted-foreground size-3" />
                  <p className="text-muted-foreground">
                    {formatAmount(0)} {sellToken.denom}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button className="rounded-md bg-white/[0.04] px-2 py-1 hover:bg-white/10">
                    HALF
                  </button>
                  <button className="rounded-md bg-white/[0.04] px-2 py-1 hover:bg-white/10">
                    MAX
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <TokenSelectDialog token={sellToken} onSubmit={(token) => setSellToken(token)} />

            <div>
              <Input
                className="border-none hover:bg-transparent!"
                inputClassname="text-3xl px-0 text-right"
                value={formatAmount(sellAmount)}
                onChange={(e) => setSellAmount(Number(e.target.value))}
              />
              <p className="text-muted-foreground mt-2 text-end text-xs">
                {formatCurrency(sellAmount)}
              </p>
            </div>
          </div>
        </section>

        <SwitchButton onClick={switchTokens} />

        <section className="rounded-md bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Buying</p>

            {activeWallet && (
              <div className="flex h-7 items-center gap-1">
                <Wallet className="stroke-muted-foreground size-3" />
                <p className="text-muted-foreground">
                  {formatAmount(0)} {buyToken.denom}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <TokenSelectDialog token={buyToken} onSubmit={(token) => setBuyToken(token)} />

            <div>
              <Input
                className="border-none hover:bg-transparent!"
                inputClassname="text-3xl px-0 text-right"
                value={formatAmount(buyAmount)}
                onChange={(e) => setBuyAmount(Number(e.target.value))}
              />

              <p className="text-muted-foreground mt-2 text-end text-xs">
                {formatCurrency(sellAmount)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {activeWallet ? (
        <Button className="w-full gap-2" disabled>
          <Rocket size={16} /> Swap
        </Button>
      ) : (
        <ConnectWalletDialog onClose={() => {}}>
          <Button className="w-full">Connect Wallet</Button>
        </ConnectWalletDialog>
      )}

      <div className="mt-3">
        <Separator className="my-2" />

        <div className="flex justify-between p-2">
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">Rate</p>
            <p>
              1 {sellToken.denom} ≈ 202.32 {buyToken.denom}
            </p>
            <ArrowRightLeft className="stroke-muted-foreground size-4" />
          </div>

          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">Fee</p>
            <p>0.05%</p>
            <button onClick={() => setShowSwapDetails(!showSwapDetails)}>
              <ChevronUp className="stroke-muted-foreground size-4" />
            </button>
          </div>
        </div>

        {showSwapDetails && (
          <div className="space-y-3 p-2">
            <div className="flex items-center justify-between">
              <div className="text-muted-foreground flex items-center gap-1">
                <p>Network fee</p>
                <Info className="size-4" />
              </div>
              <p>0.02$</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-muted-foreground flex items-center gap-1">
                <p>Max slippage</p>
                <Info className="size-4" />
              </div>
              <p>0.5%</p>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">Route</p>
              <div className="flex gap-2">
                <Badge>1 Market</Badge>
                <p>Raydium</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Swap
