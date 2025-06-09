import React from "react"

import Swap from "./_components/Swap"

export const metadata = {
  title: "Shotgun.fun - Swap",
  description: "Swap tokens on Shotgun.fun",
}

const SwapPage = () => {
  return (
    <div className="grid size-full place-content-center justify-center">
      <Swap />
    </div>
  )
}

export default SwapPage
