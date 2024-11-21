import React, { useState } from "react"

import { useIsDesktop } from "../hooks"
import useCreateUserMutation from "~/app/traders/hooks/favorites/useCreateUserMutation"
import useGetUserAccount from "~/app/traders/hooks/favorites/useGetUserAccount"

import { useAccountStore } from "../stores"
import { Button, Input } from "./ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

const ConnectButton = () => {
  const [address, setAddress] = useState("0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0")

  const { connect } = useAccountStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const { data: userAccountData } = useGetUserAccount(address)
  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()

  const onSubmit = async () => {
    if (!userAccountData) {
      await ceateUserMutation({ address }, { onSuccess: () => connect(address) })

      return
    }

    connect(address)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size={isDesktop ? "default" : "sm"}
          className="whitespace-nowrap !bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)]"
        >
          {isDesktop ? "Connect Wallet" : "Connect"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
        </DialogHeader>

        <form className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="address" className="text-base font-medium">
              Wallet Address <sup className="text-text-secondary">*</sup>
            </label>

            <Input
              id="address"
              placeholder="Insert the address you wish to connect"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </form>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" onClick={onSubmit}>
              Connect
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectButton
