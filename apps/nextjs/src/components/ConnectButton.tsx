import React, { useState } from "react"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useCreateUserMutation } from "~/app/(traders)/favorites/_hooks"

import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Button } from "./ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

const ConnectButton = () => {
  const [address] = useState("0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0")

  const { connect } = useAccountStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const { data: userAccountData } = useGetUserAccountQuery(apiBaseUrl, { newAddress: address })
  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()

  const onSubmit = async () => {
    if (!userAccountData) {
      await ceateUserMutation(
        { address: "0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" },
        { onSuccess: () => connect("0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0") }
      )

      return
    }

    connect("0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0")
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={isDesktop ? "default" : "sm"} className="whitespace-nowrap">
          Login
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Login</DialogTitle>
        </DialogHeader>

        <DialogFooter className="flex w-full !justify-center">
          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={onSubmit}>
              Login with Google
            </Button>
            <Button variant="outline" onClick={onSubmit}>
              Login with Apple
            </Button>
            <Button variant="outline" onClick={onSubmit}>
              Login Telegram
            </Button>
          </div>
        </DialogFooter>

        <p className="flex justify-end gap-1 p-4 text-text-secondary">
          {`Don't have an account?`}
          <span className="underline hover:text-white">Register</span>
        </p>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectButton
