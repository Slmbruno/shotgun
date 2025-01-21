import React, { useState } from "react"
import { FacebookIcon, GithubIcon, TwitterIcon } from "lucide-react"

import { useIsDesktop } from "../hooks"
import useCreateUserMutation from "~/app/traders/hooks/favorites/useCreateUserMutation"
import useGetUserAccount from "~/app/traders/hooks/favorites/useGetUserAccount"

import { useAccountStore } from "../stores"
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
  const [address] = useState("")

  const { connect } = useAccountStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const { data: userAccountData } = useGetUserAccount(address)
  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()

  const onSubmit = async () => {
    if (!userAccountData && address) {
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
              <p className="me-3 dark:text-white/60">G</p>
              Login with Google
            </Button>
            <Button variant="outline" onClick={onSubmit}>
              <TwitterIcon
                className="me-3 text-[#14171a] dark:text-white/60"
                size={16}
                aria-hidden="true"
              />
              Login with X
            </Button>
            <Button variant="outline" onClick={onSubmit}>
              <FacebookIcon
                className="me-3 text-[#1877f2] dark:text-white/60"
                size={16}
                aria-hidden="true"
              />
              Login with Facebook
            </Button>
            <Button variant="outline" onClick={onSubmit}>
              <GithubIcon
                className="me-3 text-[#333333] dark:text-white/60"
                size={16}
                aria-hidden="true"
              />
              Login with GitHub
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
