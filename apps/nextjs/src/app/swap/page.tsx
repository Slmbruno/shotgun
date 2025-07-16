import React from "react"

import Swap from "./_components/Swap"

export const metadata = {
  title: "Shotgun.fun - Swap",
  description: "Swap tokens on Shotgun.fun",
}

const SwapPage = () => {
  return (
    <div className="bg-background relative grid size-full place-content-center overflow-clip overflow-y-auto bg-[url('/Swap.jpg')] bg-cover bg-bottom bg-no-repeat">
      {/* <div className="from-background to-primary/10 absolute top-1/2 size-full bg-radial from-40% to-60% blur-[200px]" /> */}

      <div className="flex size-full flex-col items-center gap-14">
        <div className="flex flex-col items-center justify-center gap-2.5">
          <p className="text-base">Experience the fastest execution</p>
          <h1 className="text-5xl">Swap any token in ≤ 1 block</h1>
        </div>

        <Swap />
      </div>
    </div>
  )
}

export default SwapPage
