import React from "react"

import { useAccountStore } from "@shotgun/zustand"

import { useAuth } from "~/context/AuthContext"
import { Button } from "./ui"

const ConnectButton = () => {
  const { login, logout } = useAuth()

  const profile = useAccountStore((s) => s.profile)

  if (profile) {
    return (
      <div className="flex items-center">
        Hello {profile.name} <Button onClick={logout}>Log out</Button>
      </div>
    )
  } else {
    return (
      <Button className="border border-primary bg-[#212846] text-primary" onClick={login}>
        Log in
      </Button>
    )
  }
}

export default ConnectButton
