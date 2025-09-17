import React from "react"
import Image from "next/image"
import { AppleIcon, Wallet } from "lucide-react"
import DiscordIcon from "public/socials/DiscordIcon"

import { useAuth } from "~/context/AuthContext"
import Button from "./ui/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

const LoginDialog = () => {
  const { login: loginAuth0, loginPrivy } = useAuth()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Login</Button>
      </DialogTrigger>

      <DialogContent>
        <Image
          width={20}
          height={20}
          alt="shotgun.fun-logo"
          className="mx-auto mt-6 mb-4"
          src="/brand/favicon/32x32.png"
        />

        <DialogHeader className="border-none!">
          <DialogTitle className="justify-center text-2xl font-medium">Sign In</DialogTitle>
          <DialogDescription className="text-foreground-tertiary text-center">
            *Sign in to access the most exciting web3 trading terminal.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="mb-2 gap-4">
          <Button variant="outline" onClick={loginPrivy} className="w-full">
            <Wallet className="stroke-foreground-secondary size-4" />
            Continue with Wallet
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("google-oauth2")} className="w-full">
            <Image width={16} height={16} alt="google" src="/Google.png" /> Continue with Google
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("apple")} className="w-full">
            <AppleIcon className="stroke-foreground-secondary fill-foreground-secondary size-4" />{" "}
            Continue with Apple
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("discord")} className="w-full">
            <DiscordIcon className="fill-foreground-secondary size-4" />
            Continue with Discord
          </Button>
        </DialogBody>

        <div className="text-foreground-tertiary mb-5 text-center opacity-60">
          By creating an account, you agree to Shotgun.fun's{" "}
          <a className="underline" target="_blank" rel="noopener noreferrer" href="/privacy-policy">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a className="underline" target="_blank" rel="noopener noreferrer" href="/terms-of-use">
            Terms of Service
          </a>{" "}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default LoginDialog
