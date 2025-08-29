import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import { useBatchSwapMutation } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import { validateWallets } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { useWalletDataClient } from "~/app/trade/spot/_components/useWalletData"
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

import { SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import useTxClient from "~/context/TransactionsClientProvider"
import { parseInputValue } from "../BuySellWidget/utils"
import CurrentPresetListing from "../CurrentPresetListing"

type Props = {
  token: {
    address: string
    symbol: string
    decimals: number | null
    image: string
  }
  walletAddress: string
  isMigrating?: boolean
}

const SellCell = React.memo(({ token, walletAddress, isMigrating }: Props) => {
  const [showDialog, setShowDialog] = useState(false)
  const [amount, setAmount] = useState("0")
  const [percentage, setPercentage] = useState("0")

  const presets = useSettingsStore((s) => s.trading.presets)
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const currentPreset = useSettingsStore((s) => s.trading.presets[selectedPreset].sell)
  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])
  const activePreset = selectedPreset

  const { sendTx } = useTxClient()
  const { walletBalances } = useWalletDataClient()
  const batchSwapMutation = useBatchSwapMutation()

  const tokenBalance = useMemo(
    () => Number(walletBalances?.[walletAddress]?.[token.address]?.balance ?? 0),
    [walletBalances, walletAddress, token.address]
  )

  useEffect(() => {
    // Set default values to full amount when dialog opens
    if (showDialog && tokenBalance > 0) {
      const fullAmount = tokenBalance.toFixed(token.decimals ?? 0)
      setAmount(fullAmount)
      setPercentage("100")
    }
  }, [showDialog, tokenBalance, token.decimals])

  const validateSwap = useCallback(() => {
    let error = ""

    const solBalance = walletBalances?.[walletAddress]?.[SOL_ADDRESS]?.balance

    if (!solBalance || !Number(solBalance)) error = `No SOL in wallet`

    if (error !== "") {
      validArgs.current = null
      invalidWallets.current = [{ address: walletAddress, error }]
      return null
    }

    const validatedArgs = {
      amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** (token.decimals ?? 0))),
      from_token: token.address,
      to_token: WSOL_ADDRESS,
      preset: presets[activePreset].sell,
      wallet_address: walletAddress,
      useWSol: null,
    }

    validArgs.current = [validatedArgs]
    return validatedArgs
  }, [walletBalances, walletAddress, amount, token.decimals, token.address, presets, activePreset])

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()
    e.preventDefault()

    validateSwap()
    console.log("validArgs", validArgs.current)
    console.log("invalidWallets", invalidWallets.current)
    if (!validArgs.current) return

    const { valid, invalid } = validateWallets({
      swapArgs: validArgs.current,
      walletBalances: walletBalances ?? {},
      amount,
      inDecimals: token.decimals ?? 0,
      outDecimals: 9,
      isBuy: false,
      currentPreset: presets[activePreset].sell,
    })

    const allInvalidWallets = [...invalidWallets.current, ...invalid]

    if (allInvalidWallets.length) {
      txSendFailedToaster(allInvalidWallets)
    }

    if (!valid.length) return

    try {
      const result = await batchSwapMutation.mutateAsync(valid)

      result
        .filter((entry) => entry.hash !== null)
        .forEach((entry) =>
          sendTx({
            hash: entry.hash ?? "",
            type: "sell",
            inToken: {
              address: token.address,
              decimals: token.decimals ?? 0,
              symbol: token.symbol,
            },
            outToken: { decimals: 9, symbol: "SOL" },
            wallet_address: entry.wallet_address,
          })
        )

      setShowDialog(false)
      setAmount("0")
      setPercentage("0")
    } catch (error) {
      console.log("Error: batch swap", error)
    }
  }

  if (isMigrating) {
    return null // Temp
  }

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
                  setAmount(e.target.value)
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
