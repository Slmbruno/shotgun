import React from "react"
import Image from "next/image"
import { useTheme } from "next-themes"

import { useAuth } from "@shotgun/auth"

import { Button } from "./ui"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/Dialog"

const ShotgunLogo = () => {
  const { theme } = useTheme()

  return (
    <Image
      className="mx-auto"
      alt="shotgun.fun-logo"
      src={
        theme === "light"
          ? "/brand/logo/black.svg"
          : theme === "acl-blue"
            ? "/brand/logo/white.svg"
            : "/brand/logo/green.svg"
      }
      height={80}
      width={140}
    />
  )
}

const LoginDialog = () => {
  const { login } = useAuth()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Login</Button>
      </DialogTrigger>

      <DialogContent closeButton={false} className="p-4">
        <DialogHeader className="hidden">
          <DialogTitle>Login</DialogTitle>
        </DialogHeader>

        <ShotgunLogo />

        <p className="text-muted-foreground my-5 text-center">Login to continue</p>

        <Button
          variant="outline"
          onClick={() => login("google-oauth2")}
          className="w-full rounded-full!"
        >
          <Image width={16} height={16} alt="google" src="/Google.png" />
          Continue with Google
        </Button>

        <div className="text-muted-foreground mt-5 text-center">
          By creating an account <span className="text-foreground underline">Terms of Service</span>{" "}
          and
          <span className="text-foreground underline"> Privacy Policy</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default LoginDialog
