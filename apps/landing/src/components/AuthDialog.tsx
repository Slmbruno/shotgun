import React, { useState } from "react"
import Image from "next/image"
import { Wallet } from "lucide-react"
import AppleIcon from "public/socials/AppleIcon"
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
} from "./ui/Dialog"
import Input from "./ui/Input"
import Separator from "./ui/Separator"

type Props = {
  children: React.ReactNode
  referralCode?: string
  type?: "register" | "login"
}

const AuthDialog = ({ children, referralCode, type = "login" }: Props) => {
  const [input, setInput] = useState(referralCode ?? "")
  const [dialogType, setDialogType] = useState<"login" | "register">(type)

  const { login: loginAuth0, loginPrivy } = useAuth()

  const onOpenChange = (open: boolean) => {
    if (!open) {
      setDialogType(type)
    }
  }

  return (
    <Dialog onOpenChange={onOpenChange}>
      {children}

      <DialogContent>
        <Image
          width={20}
          height={20}
          alt="shotgun.fun-logo"
          className="mx-auto mt-6 mb-4"
          src="/brand/favicon/32x32.png"
        />

        <DialogHeader className="border-none!">
          <DialogTitle className="justify-center text-2xl font-medium">
            {dialogType === "register" ? "Sign Up" : "Login"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-center">
            {dialogType === "register" ? "Create an account" : "Login"} to access the most exciting
            web3 trading terminal.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="mb-2 gap-4">
          {dialogType === "register" && (
            <>
              <Input
                placeholder="Referral Code (Optional)"
                className="w-full"
                prefix="@"
                disabled={!!referralCode}
                inputClassname="placeholder:text-muted-foreground/60"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />

              <Separator />
            </>
          )}

          <Button variant="outline" onClick={loginPrivy} className="w-full">
            <Wallet className="stroke-foreground-secondary size-4" /> Continue with Wallet
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("google-oauth2")} className="w-full">
            <Image width={16} height={16} alt="google" src="/Google.png" /> Continue with Google
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("apple")} className="w-full">
            <AppleIcon className="fill-secondary-foreground size-4" /> Continue with Apple
          </Button>

          <Button variant="outline" onClick={() => loginAuth0("discord")} className="w-full">
            <DiscordIcon className="fill-secondary-foreground size-4" /> Continue with Discord
          </Button>
        </DialogBody>

        <div className="mb-1 flex items-center justify-center">
          <p className="text-muted-foreground">
            {dialogType === "login" ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={() => setDialogType(dialogType === "login" ? "register" : "login")}
              className="hover:text-foreground cursor-pointer underline"
            >
              {dialogType === "login" ? "Register" : "Login"}
            </span>
          </p>
        </div>

        <div className="text-muted-foreground mb-5 text-center opacity-60">
          By creating an account, you agree to Shotgun.fun's{" "}
          <a
            className="hover:text-foreground! underline!"
            target="_blank"
            rel="noopener noreferrer"
            href="/privacy-policy"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            className="hover:text-foreground! underline!"
            target="_blank"
            rel="noopener noreferrer"
            href="/terms-of-use"
          >
            Terms of Service
          </a>{" "}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AuthDialog
