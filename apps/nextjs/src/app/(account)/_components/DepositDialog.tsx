"use client"

import { QrCode } from "lucide-react"

import { Button, Image, Separator } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import CopyButton from "~/components/ui/CopyButton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { cn } from "@shotgun/utils"

type Props = {
  title?: string
  variant?: boolean
  address: string
}

const DepositDialog = ({ address, title, variant }: Props) => {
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
              <QrCode size={204} className="stroke-background rounded-2xl bg-white" />
            </div>

            <p className="text-muted-foreground mx-auto text-center">
              Scan this QR code with your phone camera.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4">
            <Separator className="my-4 flex-1" />
            <p>OR</p>
            <Separator className="my-4 flex-1" />
          </div>

          <div className="w-full px-4 pb-4">
            <div className={cn(buttonVariants({ variant: "outline" }), "w-full gap-4")}>
              {address}
              <CopyButton text={address} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DepositDialog
