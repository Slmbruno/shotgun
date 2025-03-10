"use client"

import { QrCode } from "lucide-react"

import { Button, Image, Separator } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { useAccountStore } from "@shotgun/zustand"

type Props = {
  title?: string
  variant?: boolean
}

const DepositDialog = ({ title, variant }: Props) => {
  const wallet = useAccountStore((s) => s.wallet)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full" variant={variant ? "outline" : "default"}>
          {title ?? "Deposit"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deposit Funds</DialogTitle>
        </DialogHeader>

        <DialogDescription></DialogDescription>
        <div className="flex flex-col gap-4">
          <div className="mx-auto w-52">
            <div className="flex justify-between">
              <p>Wallet Type</p>

              <div className="flex items-center gap-1">
                <Image
                  alt=""
                  className="size-4 rounded-full"
                  src="https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756"
                />

                <p>Solana</p>
              </div>
            </div>

            <div className="my-4 grid w-full place-content-center">
              <QrCode size={204} className="rounded-2xl bg-white stroke-background" />
            </div>

            <p className="mx-auto text-center text-muted-foreground">
              Scan this QR code with your phone camera.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4">
            <Separator className="my-4 flex-1" />
            <p>OR</p>
            <Separator className="my-4 flex-1" />
          </div>

          <div className="w-full px-4 pb-4">
            <Button variant="outline" className="w-full gap-4">
              {wallet?.address}
              <CopyButton text={wallet?.address ?? ""} />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DepositDialog
