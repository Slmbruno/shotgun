"use client"

import React from "react"
import { useRouter } from "next/navigation"

import { useAccountStore } from "@shotgun/zustand"

import { useAuth } from "~/context/AuthContext"
import { env } from "~/env"
import Loader from "./Loader"

const LoadingOverlay = () => {
  return (
    <div className="bg-background/20 fixed inset-0 z-[9999] flex items-center justify-center backdrop-blur-sm">
      <div className="flex w-full flex-col items-center justify-center">
        <Loader contained />
        <p className="text-foreground mt-6 text-base font-medium">Authenticating</p>
      </div>
    </div>
  )
}

const AuthenticationOverlay = () => {
  const profile = useAccountStore((s) => s.profile)
  const router = useRouter()

  const { isAuthenticating, isAuthenticated } = useAuth()

  if (isAuthenticating) {
    return <LoadingOverlay />
  }

  if (env.NEXT_PUBLIC_DEV_ENV !== "true" && env.NEXT_PUBLIC_QA_TESTING !== "true") {
    if (!isAuthenticated || (profile && !profile.tags.includes("alpha"))) {
      router.replace(env.NEXT_PUBLIC_LANDING_URL)

      return (
        <div className="to-foreground/6 from-background/0 bg-background fixed inset-0 z-[9999] flex h-dvh w-screen items-center justify-center bg-gradient-to-br">
          <p className="text-foreground mt-6 text-base font-medium">Not Authorized</p>
        </div>
      )
    }

    return null
  }
}

export default AuthenticationOverlay
