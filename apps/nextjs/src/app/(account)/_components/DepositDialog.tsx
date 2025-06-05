"use client"

import { useState } from "react"
import { Info } from "lucide-react"
import { QRCode } from "react-qrcode-logo"

import { Button, Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { formatAmount } from "@shotgun/utils/format"

// import { useMoonPay } from "~/context/MoonPayProvider"

type Props = {
  title?: string
  variant?: boolean
  address: string
}

const DepositDialog = ({ address, title, variant }: Props) => {
  const [open, setOpen] = useState(false)

  // const { setShowWidget } = useMoonPay()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="sm" variant={variant ? "outline" : "default"}>
          {title ?? "Deposit"}
        </Button>
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Deposit Funds</DialogTitle>
        </DialogHeader>

        <DialogDescription></DialogDescription>
        <DialogBody>
          <div className="flex justify-between">
            <div className="flex items-center gap-1">
              <Image alt="" className="size-4 rounded-full" src="/SOL.jpg" />

              <p>Solana</p>
            </div>

            <div className="text-muted-foreground">
              Balance: <span className="text-foreground font-medium">{formatAmount(0)} SOL</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2">
            <Info className="stroke-muted-foreground size-4" />
            <p className="text-muted-foreground">
              Only deposit SOL through the Solana network for this address.
            </p>
          </div>

          <div className="mx-auto my-5 w-fit rounded-md bg-white p-0.5">
            <QRCode
              value={`solana:${address}`}
              size={150}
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

          <p className="text-muted-foreground mb-1">Solana Address</p>

          <div className="border-border flex items-center justify-between gap-2 rounded-md border px-4 py-2">
            <p className="break-all">{address}</p>
            <CopyButton text={address} />
          </div>
          {/* <div className="flex items-center gap-2">
            <Separator className="my-4 flex-1" />
            <p>OR</p>
            <Separator className="my-4 flex-1" />
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setShowWidget(true)
              setOpen(false)
            }}
          >
            <Image alt="" className="size-4 rounded-full" src="/Moonpay.png" />
            Continue with MoonPay
          </Button> */}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default DepositDialog
