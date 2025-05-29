"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import Loader from "~/components/ui/Loader"

import { useAuth } from "@shotgun/auth"

export default function PopupCallback() {
  const { webAuth } = useAuth()
  const params = useSearchParams()

  useEffect(() => {
    const referralCode = document.cookie
      .split("; ")
      .find((row) => row.startsWith("referral_code="))
      ?.split("=")[1]

    webAuth.authorize({
      connection: "google-oauth2",
      state: JSON.stringify({
        origin: window.location.origin + "/auth",
        referral_code: referralCode,
      }),
    })
  }, [webAuth, params])

  return (
    <div className="grid h-screen w-screen place-items-center">
      <Loader contained />
    </div>
  )
}
