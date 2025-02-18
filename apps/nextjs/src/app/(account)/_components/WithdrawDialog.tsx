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

import { useAccountStore } from "@shotgun/zustand"

const WithdrawDialog = () => {
  const wallets = useAccountStore((s) => s.wallets)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Withdraw</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw Funds</DialogTitle>
        </DialogHeader>

        <DialogDescription>Withdraw Funds to a wallet of your choice</DialogDescription>

        <div className="mt-2 flex gap-2 bg-white/5 p-4">
          <div className="flex flex-col gap-2">
            {wallets.map((wallet) => (
              <div key={wallet.address}>{wallet.address}</div>
            ))}
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-full">Withdraw</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default WithdrawDialog
