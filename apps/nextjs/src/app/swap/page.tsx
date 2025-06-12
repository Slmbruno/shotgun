import React from "react"

import Swap from "./_components/Swap"

export const metadata = {
  title: "Shotgun.fun - Swap",
  description: "Swap tokens on Shotgun.fun",
}

const SwapPage = () => {
  return (
    <div className="bg-background relative grid size-full place-content-center justify-center overflow-clip">
      <div className="from-background to-primary/10 absolute top-1/2 size-full bg-radial from-40% to-60% blur-[200px]" />

      <Swap />
    </div>
  )
}

export default SwapPage
