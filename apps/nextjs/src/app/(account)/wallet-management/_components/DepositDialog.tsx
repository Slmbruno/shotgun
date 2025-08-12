"use client"

import { useState } from "react"
import { Copy, Timer } from "lucide-react"
import { QRCode } from "react-qrcode-logo"
import { toast } from "sonner"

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

import { formatAmount } from "@shotgun/utils/format"

type Props = {
  title?: string
  address: string
  secondary?: boolean
}

const DepositDialog = ({ address, title, secondary = false }: Props) => {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-fit" size="sm" variant={secondary ? "ghost" : "default"}>
          {title ?? "Deposit"}
        </Button>
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Deposit</DialogTitle>
        </DialogHeader>

        <DialogDescription></DialogDescription>

        <div className="from-primary/[0.02] to-primary/10 flex items-center gap-4 bg-gradient-to-r p-4">
          <div className="flex flex-col items-center gap-2">
            <Image src={undefined} alt="solana" width={36} height={36} className="rounded-sm" />
            <Badge variant="outline" size="sm">
              <Timer size={12} />
              <p>15:33</p>
            </Badge>
          </div>

          <div className="space-y-1 text-base">
            <p className="text-primary font-medium">Deposit now & unlock 30% cashback!</p>
            <p>Deposit in the next 30 mins to get access to 30% cashback on all your trades.</p>
          </div>
        </div>

        <DialogBody>
          <div className="flex flex-col items-center gap-1">
            <p className="text-foreground-tertiary">You Wallet SOL Balances</p>
            <div className="flex items-center gap-1">
              <Image alt="" src="/Solana.svg" width={12} height={12} className="my-0.5" />

              <p className="text-base font-medium">{formatAmount(0)}</p>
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
            <p className="text-foreground-tertiary text-center text-xs break-all">{address}</p>
            <CopyButton text={address} size={12} />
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
              void navigator.clipboard.writeText(address)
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
