import React from "react"

import Swap from "./_components/Swap"

export const metadata = {
  title: "Shotgun.fun - Swap",
  description: "Swap tokens on Shotgun.fun",
}

const SwapPage = () => {
  return (
    <div className="bg-background relative grid size-full place-content-center bg-[url('/Swap.jpg')] bg-cover bg-bottom bg-no-repeat p-2 lg:overflow-clip lg:overflow-y-auto lg:p-0">
      {/* <div className="from-background to-primary/10 absolute top-1/2 size-full bg-radial from-40% to-60% blur-[200px]" /> */}

      <div className="flex size-full flex-col items-center gap-6 lg:gap-14">
        <div className="flex flex-col items-center justify-center gap-2.5">
          <p className="lg:text-base">Experience the fastest execution</p>
          <h1 className="p-1 text-center text-2xl lg:text-5xl">Swap any token in ≤ 1 block</h1>
        </div>

        <Swap />
      </div>
    </div>
  )
}

export default SwapPage
