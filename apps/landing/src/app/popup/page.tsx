"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import Loader from "~/components/ui/Loader"

import { useAuth } from "~/context/AuthContext"

export default function PopupCallback() {
  const { webAuth } = useAuth()
  const params = useSearchParams()

  useEffect(() => {
    const referralCode = document.cookie
      .split("; ")
      .find((row) => row.startsWith("referral_code="))
      ?.split("=")[1]

    const connection = params.get("connection") || undefined

    webAuth.authorize({
      scope: "openid profile email",
      connection,
      prompt: "login",
      state: JSON.stringify({
        origin: window.location.origin + "/auth",
        referral_code: referralCode,
        params: { prompt: "login" },
      }),
    })
  }, [webAuth, params])

  return (
    <div className="grid h-screen w-screen place-items-center">
      <Loader contained />
    </div>
  )
}
