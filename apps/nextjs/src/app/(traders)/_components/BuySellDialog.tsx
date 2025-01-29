import React, { useState } from "react"
import { ArrowUpDown, Wallet } from "lucide-react"

import { useCurrencyFormatter, useMarketTokens } from "~/hooks"

import { ConnectWalletDialog } from "~/app/proposals/components/Modals"
import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { useAccountStore } from "~/stores"
import SwapSettingsDialog from "./SwapSettingsDialog"

const BuySellDialog = () => {
  const { data: tokens } = useMarketTokens()
  const [sellToken, setSellToken] = useState("SOL")
  const [buyToken, setBuyToken] = useState("USDC")
  const [sellAmount, setSellAmount] = useState(0)
  const [buyAmount, setBuyAmount] = useState(0)

  const { formatCurrency } = useCurrencyFormatter()

  const wallet = useAccountStore((s) => s.wallet)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="text-white">
          Buy / Sell
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Swap</DialogTitle>
        </DialogHeader>

        <div className="flex w-full justify-end px-4">
          <SwapSettingsDialog />
        </div>

        <div className="space-y-4 p-4">
          <div className="relative rounded-md bg-white/[0.02]">
            <section className="p-4">
              <div className="flex items-center justify-between">
                <p className="mb-3 text-base">Sell</p>
                {wallet && (
                  <div className="flex items-center gap-1">
                    <Wallet className="size-3 stroke-text-secondary" />
                    <p>0 {sellToken}</p>

                    <button className="rounded-sm bg-white/5 px-1 py-0.5 hover:bg-white/10">
                      HALF
                    </button>
                    <button className="rounded-sm bg-white/5 px-1 py-0.5 hover:bg-white/10">
                      MAX
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <Select value={sellToken} onValueChange={(val) => setSellToken(val)}>
                  <SelectTrigger size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(tokens ?? {}).map((entry, index) => (
                      <SelectItem key={index} value={entry.denom}>
                        {entry.denom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div>
                  <Input
                    type="number"
                    value={sellAmount}
                    onChange={(e) => setSellAmount(Number(e.target.value))}
                  />
                  <p className="mt-2 text-end text-xs text-text-secondary">
                    {formatCurrency(sellAmount)}
                  </p>
                </div>
              </div>
              <div className="flex flex-1 items-center gap-6">
                <div className="h-px w-full flex-1 place-content-center rounded-full border border-white/5 bg-white/5" />

                <button
                  onClick={() => {
                    setBuyToken(sellToken)
                    setSellToken(buyToken)
                  }}
                  className="grid size-8 shrink-0 place-content-center rounded-full border border-white/5 hover:bg-white/10"
                >
                  <ArrowUpDown className="size-4 stroke-text-secondary" />
                </button>

                <div className="h-px flex-1 place-content-center rounded-full border border-white/5 bg-white/5" />
              </div>
            </section>

            <section className="p-4">
              <div className="flex items-center justify-between">
                <p className="mb-3 text-base">Buy</p>

                {wallet && (
                  <div className="flex items-center gap-1">
                    <Wallet className="size-3 stroke-text-secondary" />
                    <p>0 {buyToken}</p>

                    <button className="rounded-sm bg-white/5 px-1 py-0.5 hover:bg-white/10">
                      HALF
                    </button>
                    <button className="rounded-sm bg-white/5 px-1 py-0.5 hover:bg-white/10">
                      MAX
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center justify-between">
                  <Select value={buyToken} onValueChange={(val) => setBuyToken(val)}>
                    <SelectTrigger size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(tokens ?? {}).map((entry, index) => (
                        <SelectItem key={index} value={entry.denom}>
                          {entry.denom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Input
                    type="number"
                    value={buyAmount}
                    onChange={(e) => setBuyAmount(Number(e.target.value))}
                  />
                  <p className="mt-2 text-end text-xs text-text-secondary">
                    {formatCurrency(sellAmount)}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {wallet ? (
            <Button className="w-full" disabled>
              Swap
            </Button>
          ) : (
            <ConnectWalletDialog
              onClose={() => {
                //TODO
              }}
            >
              <Button className="w-full">Connect Wallet</Button>
            </ConnectWalletDialog>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default BuySellDialog
