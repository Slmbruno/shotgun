import React from "react"
import Image from "next/image"

import { WaitlistButton } from "./Hero"

const Section1 = () => {
  return (
    <section className="relative mx-auto flex w-full flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-9 md:flex-row md:gap-14 md:px-10 lg:gap-16 lg:px-32 xl:gap-28 xl:px-0">
        <div className="flex flex-col items-center gap-8 md:w-1/2 md:items-start lg:w-2/3 lg:gap-12 xl:w-1/2">
          <div className="bg-primary/20 absolute top-1/2 -right-16 size-[600px] -translate-y-1/2 rounded-full blur-[160px]" />

          <h1 className="font-funnel text-center text-4xl font-semibold md:text-start md:text-5xl lg:text-6xl xl:text-7xl">
            It’s all about smart moves
          </h1>

          <div className="bg-card flex w-fit items-center rounded-[20px] p-2 md:p-2.5 lg:h-16 lg:gap-4">
            <p className="border-foreground/20 text-accent-foreground rounded-lg border px-2 py-2 text-xs font-medium whitespace-nowrap md:px-4 md:py-3.5 md:text-sm lg:rounded-xl lg:px-5 lg:text-xl">
              Discover Top Traders
            </p>
            <p className="text-muted-foreground px-2 py-2 text-xs font-medium whitespace-nowrap md:px-4 md:py-3.5 md:text-sm lg:px-5 lg:text-xl">
              Trenches
            </p>
            <p className="text-muted-foreground px-2 py-2 text-xs font-medium whitespace-nowrap md:px-4 md:py-3.5 md:text-sm lg:px-5 lg:text-xl">
              Trending
            </p>
          </div>

          <p className="text-muted-foreground px-5 md:text-base lg:text-lg">
            The only place in crypto where you can find the best on-chain traders and their
            historical PnL. <br />
            <br />
            Filter, track and copy their moves in real time.
          </p>

          <div className="px-5">
            <WaitlistButton />
          </div>
        </div>

        <div className="md:h-[560px] lg:h-[600px] xl:h-[720px]">
          <Image
            src="/Shotgun.Fun_LP_Terminal.png"
            alt="Shotgun"
            width={1080}
            height={720}
            className="h-[560px] w-auto md:absolute lg:h-[600px] xl:h-[720px]"
          />{" "}
        </div>
      </div>
    </section>
  )
}

export default Section1
