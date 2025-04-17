import React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { Button } from "../ui/Button"

const Section2 = () => {
  return (
    <section className="relative mx-auto flex w-full flex-col gap-40 px-3 pt-40 pb-48 lg:px-0">
      <div className="relative mx-auto flex h-full max-w-6xl flex-col">
        <h1 className="font-funnel mb-12 text-center text-3xl font-semibold text-balance lg:text-left lg:text-5xl">
          Trade like you know what's coming.
        </h1>

        <div className="relative flex w-full flex-col gap-5 overflow-hidden lg:h-[520px] lg:flex-row">
          <div className="relative h-[400px] overflow-hidden rounded-md border border-[#FAFAFA0D] p-6 lg:h-full lg:flex-1 lg:p-8">
            <div className="bg-primary/30 absolute bottom-0 left-1/2 size-[495px] -translate-x-1/2 rounded-full blur-[160px]" />

            <div className="flex justify-between">
              <div className="flex w-3/4 flex-col gap-3">
                <h3 className="font-funnel text-2xl font-bold">DISCOVER TOP TRADERS</h3>
                <p className="text-muted-foreground">
                  Whether you're a beginner or a seasoned trader, our data-rich terminal makes it
                  easy to track, filter, and copy traders.
                </p>
              </div>

              <Button size="icon" className="shrink-0">
                <ArrowUpRight className="stroke-primary size-4" />
              </Button>
            </div>

            <Image
              src="/Shotgun.Fun_LP_TTerminal.png"
              alt="logo"
              width={600}
              height={328}
              className="absolute -right-0 -bottom-0"
            />
          </div>

          <div className="relative h-[400px] max-w-7xl overflow-hidden rounded-md border border-[#FAFAFA0D] p-6 lg:h-full lg:flex-1 lg:p-8">
            <div className="bg-primary/30 absolute bottom-0 left-1/2 size-[495px] -translate-x-1/2 rounded-full blur-[160px]" />

            <div className="flex justify-between">
              <div className="flex w-3/4 flex-col gap-3">
                <h3 className="font-funnel text-2xl font-bold">COPY THEIR MOVES</h3>
                <p className="text-muted-foreground">
                  Your trading sidekick, always on. Whether you're copying trades, or executing your
                  own. Do it all, on the go and on auto-pilot.
                </p>
              </div>

              <Button size="icon" className="shrink-0">
                <ArrowUpRight className="stroke-primary size-4" />
              </Button>
            </div>

            <Image
              src="/Shotgun.Fun_LP_Bot.png"
              alt="logo"
              width={360}
              height={740}
              className="absolute -bottom-0 left-1/2 -translate-x-1/2"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Section2
