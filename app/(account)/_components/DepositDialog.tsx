"use client"

import { Info, QrCode } from "lucide-react"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

const DepositDialog = ({ title, variant }: { title?: string; variant?: boolean }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={variant ? "outline" : "default"} className="w-full">
          {title ?? "Deposit"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Fund USDC on Arbitrum</DialogTitle>
        </DialogHeader>

        <DialogDescription>{`In order to fund any deal, you're required to use Shotgun embedded wallet. You can fund it however you prefer, but Shotgun deals with only accept USDC. Shotgun is built on Arbitrum. You can deposit ETH to this wallet to use as gas for withdrawals.`}</DialogDescription>

        <div className="mt-2 flex gap-2 bg-white/5 p-4">
          <Info size={16} className="shrink-0" />
          <div>
            <p>Only USDC on Arbiturum is accepted in Shotgun deals</p>

            <p>
              Any other assets deposited to this wallet will not be eligible to be used to fund
              Shotgun deals. If you deposit other assets, you may need to export and manage your
              private key in order to access the funds.
            </p>
          </div>
        </div>
        <div className="my-6 grid w-full place-content-center">
          <QrCode size={120} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-full">Bridge</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DepositDialog
