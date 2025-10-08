import React, { useEffect, useMemo, useState } from "react"

import useSendTransactions from "../../_hooks/useSendTransactions"
import { useSolPrice } from "@shotgun/hooks"

import { Button, Image, Input, Separator, Slider } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Label } from "~/components/ui/Label"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import { parseInputValue } from "../BuySellWidget/utils"
import CurrentPresetListing from "../CurrentPresetListing"
import useValidateTradeAmount from "../useValidateTradeAmount"
import { useWalletBalancesStore } from "../useWalletBalancesStore"

type Props = {
  token: {
    address: string
    symbol: string
    decimals: number | null
    image: string
    price: number
  }
  walletAddresses: string[]
  isMigrating?: boolean
}

const SellCell = React.memo(({ token, walletAddresses, isMigrating }: Props) => {
  const [showDialog, setShowDialog] = useState(false)
  const [amount, setAmount] = useState("0")
  const [percentage, setPercentage] = useState("0")

  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const currentPreset = useSettingsStore((s) => s.trading.presets[selectedPreset].sell)

  const walletBalances = useWalletBalancesStore((s) => s.balances)

  const sendSwapTransactions = useSendTransactions()
  const validateTradeAmount = useValidateTradeAmount()

  const solPrice = useSolPrice(solanaApiBaseUrl)

  const tokenBalance = useMemo(() => {
    return walletAddresses.reduce((acc, walletAddress) => {
      return acc + Number(walletBalances[walletAddress]?.[token.address]?.balance ?? 0)
    }, 0)
  }, [walletBalances, walletAddresses, token.address])

  useEffect(() => {
    // Set default values to full amount when dialog opens
    if (showDialog && tokenBalance > 0) {
      const fullAmount = tokenBalance.toFixed(token.decimals ?? 0)
      setAmount(fullAmount)
      setPercentage("100")
    }
  }, [showDialog, tokenBalance, token.decimals])

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()
    e.preventDefault()

    const tokenInfo = {
      address: token.address,
      symbol: token.symbol,
      decimals: token.decimals,
      price: token.price,
      image: token.image,
    }

    const res = validateTradeAmount({
      value: percentage,
      tradeType: OrderType.SELL,
      tradeMode: "percent",
      inTokenInfo: tokenInfo,
      wallets: walletAddresses,
    })

    if (!res.success) return

    const txAmountInSol = (Number(amount) * token.price) / (solPrice.data?.price ?? 0)

    await sendSwapTransactions({
      validArgs: res.validArgs,
      invalidWallets: res.invalidWallets,
      orderType: OrderType.SELL,
      txSolAmount: txAmountInSol,
      inTokenInfo: tokenInfo,
    })

    setShowDialog(false)
    setAmount("0")
    setPercentage("0")
  }

  if (isMigrating) return null

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-destructive">
          Sell
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sell {token.symbol} Coin</DialogTitle>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-4">
          <div className="flex items-end gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <Label>Amount</Label>
              <Input
                value={amount}
                onChange={(e) => {
                  let newAmount = parseInputValue(e.target.value, token.decimals ?? 0)

                  if (Number(newAmount) > tokenBalance) {
                    newAmount = tokenBalance.toString()
                  }

                  setAmount(newAmount)

                  // Update percentage based on amount
                  if (tokenBalance > 0) {
                    const newPercentage = (Number(newAmount) / tokenBalance) * 100
                    setPercentage(String(Math.min(100, Math.max(0, newPercentage)).toFixed(0)))
                  }
                }}
                suffix={
                  <Image
                    src={token.image}
                    alt={token.symbol}
                    width={16}
                    height={16}
                    className="size-4 rounded-full"
                  />
                }
              />
            </div>

            <Input
              suffix="%"
              value={percentage}
              className="w-[100px]"
              onChange={(e) => {
                setPercentage(parseInputValue(e.target.value))
                setAmount(
                  parseInputValue(
                    String(tokenBalance * (Number(e.target.value) / 100)),
                    token.decimals ?? 0
                  )
                )
              }}
            />
          </div>
          <p className="text-foreground-tertiary text-xs">
            ≈{" "}
            {formatAmount((Number(amount) * token.price) / (solPrice.data?.price ?? 0), {
              precision: 1,
            })}{" "}
            SOL
          </p>
          <div className="relative z-10 mt-4 mb-5 w-full">
            <Slider
              className="pb-8"
              max={tokenBalance}
              step={tokenBalance / 50}
              value={[Number(amount)]}
              onValueChange={(v) => {
                if (v[0] === undefined) return

                setPercentage(String((v[0] > 0 ? (v[0] / tokenBalance) * 100 : 0).toFixed(0)))
                setAmount(String(v[0] > 0 ? v[0].toFixed(token.decimals ?? 0) : 0))
              }}
            />

            {/* TODO: this could be dynamic later on */}
            {/* Check other sliders like limit / market close for same cleanup */}
            <div className="absolute inset-0 -z-10 mt-4">
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-0 text-xs transition-all",
                  Number(amount) > 0 && "text-foreground"
                )}
              >
                0%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                  Number(amount) >= 0.25 * tokenBalance && "text-foreground"
                )}
              >
                25%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                  Number(amount) >= 0.5 * tokenBalance && "text-foreground"
                )}
              >
                50%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                  Number(amount) >= 0.75 * tokenBalance && "text-foreground"
                )}
              >
                75%
              </div>
              <div
                className={cn(
                  "text-foreground-tertiary absolute right-0 text-xs transition-all",
                  Number(amount) === Number(tokenBalance.toFixed(token.decimals ?? 0)) &&
                    "text-foreground"
                )}
              >
                100%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <p className="text-primary">{selectedPreset}</p>
            <Separator orientation="vertical" className="h-3" />
            <CurrentPresetListing currentPreset={currentPreset} />
          </div>
        </DialogBody>

        <DialogFooter>
          <Button variant="destructive" className="w-full" onClick={onSubmit}>
            Sell {token.symbol}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
})

SellCell.displayName = "SellCell"

export default SellCell
