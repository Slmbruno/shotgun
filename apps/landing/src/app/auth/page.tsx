"use client"

import { useEffect } from "react"
import { useSearchParams } from "next/navigation"

import Loader from "~/components/ui/Loader"

export default function Auth() {
  const params = useSearchParams()

  useEffect(() => {
    const access_token = params.get("access_token")

    if (access_token) {
      localStorage.setItem("access_token", access_token)

      window.close()
    }
  }, [params])

  return (
    <div className="grid h-screen w-screen place-items-center">
      <Loader contained />
      <p className="mt-4">Authenticating...</p>
    </div>
  )
}
