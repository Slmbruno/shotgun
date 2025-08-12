import { useState } from "react"
import { Trash } from "lucide-react"

import { useDeleteWalletMutation } from "@shotgun/hooks/execution"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Button } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Wallet } from "@shotgun/types/account"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

type Props = {
  wallet: Wallet
  disabled?: boolean
}

const DeleteWalletDialog = ({ wallet, disabled }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const deleteWalletMutation = useDeleteWalletMutation(executionApiBaseUrl)
  const { setActiveWallet, setPrimaryWallet, removeWallet } = useAccountStore((s) => s.actions)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const { spotWallets } = useWalletDataClient()

  const onDeleteWallet = () => {
    deleteWalletMutation.mutate(
      { public_key: wallet.address },
      {
        onSuccess: () => {
          setActiveWallet(wallet.address)

          if (primaryWallet === wallet.address) {
            setPrimaryWallet(spotWallets?.find((w) => w.address !== wallet.address)?.address ?? "")
          }

          removeWallet(wallet.address)
        },
      }
    )
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger
            disabled={disabled || spotWallets?.length === 1}
            className={cn(buttonVariants({ variant: "ghost", size: "icon", className: "group" }))}
          >
            <Trash
              size={16}
              className="stroke-foreground-tertiary group-hover:stroke-destructive"
            />
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Delete Wallet</p>
        </TooltipContent>
      </Tooltip>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Delete Wallet: {spotWallets?.find((w) => w.address === wallet.address)?.wallet_name}
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          <p className="text-foreground-tertiary">
            This will PERMANENTLY remove this wallet from your list. You will only be able to
            re-import it using its private key.{" "}
          </p>
        </DialogBody>

        <DialogFooter>
          <Button variant="destructive" className="w-full" onClick={onDeleteWallet}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteWalletDialog
