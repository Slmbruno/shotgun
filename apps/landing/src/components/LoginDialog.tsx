import React from "react"
import Image from "next/image"

import { useAuth } from "@shotgun/auth"

import Button from "./ui/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/Dialog"

const LoginDialog = ({ children }: { children: React.ReactNode }) => {
  const { login } = useAuth()

  return (
    <Dialog>
      {children}

      <DialogContent>
        <Image
          className="mx-auto mt-6 mb-4"
          alt="shotgun.fun-logo"
          src="/brand/favicon/32x32.png"
          height={20}
          width={20}
        />

        <DialogHeader className="border-none!">
          <DialogTitle className="justify-center text-2xl font-medium">Sign In</DialogTitle>
          <DialogDescription className="text-muted-foreground text-center">
            Log in to unlock tailored content and stay connected with your community.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="mb-2 gap-4">
          <Button variant="outline" onClick={() => login("google-oauth2")} className="w-full">
            <Image width={16} height={16} alt="google" src="/Google.png" /> Continue with Google
          </Button>

          <Button variant="outline" onClick={() => login("apple")} className="w-full">
             Continue with Apple
          </Button>

          <Button variant="outline" onClick={() => login("twitter")} className="w-full">
            <Image width={16} height={16} alt="google" src="/X2.svg" /> Continue with X
          </Button>

          <Button variant="outline" onClick={() => login("discord")} className="w-full">
            <Image width={16} height={16} alt="google" src="/Discord.png" /> Continue with Discord
          </Button>
        </DialogBody>

        <div className="text-muted-foreground mb-5 text-center opacity-60">
          By creating an account, you agree to Shotguns.fun's{" "}
          <a className="underline" target="_blank" rel="noopener noreferrer" href="/privacy">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a className="underline" target="_blank" rel="noopener noreferrer" href="/terms">
            Terms of Service
          </a>{" "}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default LoginDialog
