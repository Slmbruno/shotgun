import { useState } from "react"
import { Trash } from "lucide-react"

import { useDeleteWalletMutation } from "@shotgun/hooks/execution"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Button } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Wallet } from "@shotgun/types/account"
import { cn } from "@shotgun/utils"

import { executionApiBaseUrl } from "~/constants"

type Props = {
  wallet: Wallet
}

const DeleteWalletDialog = ({ wallet }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const deleteWalletMutation = useDeleteWalletMutation(executionApiBaseUrl)

  const { spotWallets } = useWalletDataClient()

  const onDeleteWallet = () => {
    deleteWalletMutation.mutate({ public_key: wallet.address })
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger
            disabled={spotWallets?.length === 1}
            className={cn(buttonVariants({ variant: "ghost", size: "icon", className: "group" }))}
          >
            <Trash size={16} className="stroke-muted-foreground group-hover:stroke-destructive" />
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Delete Wallet</p>
        </TooltipContent>
      </Tooltip>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Wallet</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="text-muted-foreground">
            Are you sure you want to delete this wallet? This action cannot be undone.
          </p>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>

          <Button variant="destructive" onClick={onDeleteWallet}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteWalletDialog
