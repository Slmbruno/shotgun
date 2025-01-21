import React from "react"

import useCreateUserMutation from "~/app/traders/hooks/favorites/useCreateUserMutation"
import useGetUserAccount from "~/app/traders/hooks/favorites/useGetUserAccount"

import { useAccountStore } from "~/stores"
import { Button } from "../ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/Dialog"

type Props = {
  isOpen: boolean
  onClose: () => void
  onOpenChange: () => void
}
const ConnectRequiredDialog = ({ isOpen, onClose, onOpenChange }: Props) => {
  const address = useAccountStore((s) => s.wallet?.address)

  const { connect } = useAccountStore((s) => s.actions)

  const { data: userAccountData } = useGetUserAccount(address)
  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()

  const onSubmit = async () => {
    const onSuccess = () => {
      connect("0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0")
      onClose()
    }

    if (!userAccountData && address) {
      await ceateUserMutation({ address }, { onSuccess })
      return
    }

    onSuccess()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>You need an account to use this feature!</DialogTitle>
        </DialogHeader>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" onClick={onSubmit}>
              Login
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectRequiredDialog
