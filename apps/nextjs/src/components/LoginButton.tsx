import React from "react"

import { useAuth } from "~/context/AuthContext"
import { Button } from "./ui"

const LoginButton = () => {
  const { login } = useAuth()

  return (
    <Button variant="positive" onClick={login}>
      Log in
    </Button>
  )
}

export default LoginButton
