"use client"

import { useEffect, useMemo, useState } from "react"
import { Copy, Timer } from "lucide-react"
import { parseAsBoolean, useQueryState } from "nuqs"
import { QRCode } from "react-qrcode-logo"
import { toast } from "sonner"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Button, Image } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/components/ui/Tooltip"

import { formatAmount } from "@shotgun/utils/format"

import { useCountdownTimerContext } from "~/context/CountdownTimerContext"

type Props = {
  title?: string
  address?: string
}

const DepositDialog = ({ address, title }: Props) => {
  const [open, setOpen] = useState(false)
  const [onboard, setOnboard] = useQueryState("onboard", parseAsBoolean.withDefault(false))

  const { timeLeft, isActive, formatTime } = useCountdownTimerContext()

  const { spotWallets, balancesByWallet } = useWalletDataClient()

  const addressToUse = useMemo(
    () => address ?? spotWallets[0]?.address ?? "",
    [address, spotWallets]
  )

  useEffect(() => {
    if (onboard && !open) {
      setOpen(true)
      void setOnboard(null)
    }
  }, [open, onboard, setOnboard])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-fit" size="sm">
          {title ?? "Deposit"}
        </Button>
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Deposit</DialogTitle>
        </DialogHeader>

        <DialogDescription></DialogDescription>

        {isActive && (
          <div className="from-primary/[0.02] to-primary/10 flex items-center gap-4 bg-gradient-to-r p-4">
            <div className="flex flex-col items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="cursor-help">
                      <Timer size={40} className="text-primary" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>
                      Deposit and make first trade on Solana before time runs out to unlock
                      additional cashback
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <p className="text-base font-bold">{formatTime(timeLeft)}</p>
            </div>

            <div className="space-y-1 text-base">
              <p className="text-primary font-medium">Deposit & make first trade!</p>
              <p>
                Deposit and make your first trade on Solana in the next {formatTime(timeLeft)} to
                unlock 5% cashback on all your trades.
              </p>
            </div>
          </div>
        )}

        <DialogBody>
          <div className="flex flex-col items-center gap-1">
            <p className="text-foreground-tertiary">Your Wallet SOL Balances</p>
            <div className="flex items-center gap-1">
              <Image alt="" src="/Solana.svg" width={12} height={12} className="my-0.5" />

              <p className="text-base font-medium">
                {formatAmount(balancesByWallet[addressToUse]?.solAmount)}
              </p>
            </div>
          </div>

          <div className="mx-auto mt-4 mb-3 w-fit rounded-md bg-white p-0.5">
            <QRCode
              value={`solana:${address}`}
              size={170}
              qrStyle="dots"
              eyeRadius={0}
              logoImage="/SOL.jpg"
              logoWidth={32}
              logoHeight={32}
              logoPaddingStyle="circle"
              enableCORS
              removeQrCodeBehindLogo
            />
          </div>

          <div className="flex w-full items-center justify-center gap-1">
            <p
              className="text-foreground-tertiary text-center text-xs break-all hover:cursor-pointer hover:underline"
              onClick={() => {
                void navigator.clipboard.writeText(addressToUse)
                toast.success("Address copied to clipboard")
              }}
            >
              {address}
            </p>
            <CopyButton text={addressToUse} size={12} />
          </div>

          <div className="mt-4 mb-1">
            <Badge variant="alert" size="lg" className="text-xs">
              Only deposit SOL through the Solana network for this address.
            </Badge>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-full"
            onClick={() => {
              void navigator.clipboard.writeText(addressToUse)
              toast.success("Address copied to clipboard")
            }}
          >
            <Copy size={16} />
            Copy Address
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DepositDialog
