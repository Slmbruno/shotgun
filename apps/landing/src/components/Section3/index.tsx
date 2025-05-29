import React from "react"
import Image from "next/image"
import { Clock, Copy, Crosshair, Currency, Rocket, Smartphone } from "lucide-react"

import Button from "../ui/Button"
import { FeatureCard } from "./FeatureCard"

const Section3 = () => {
  return (
    <div className="relative mx-auto flex w-full flex-col px-2 lg:px-0">
      <section className="mx-auto flex w-full max-w-6xl flex-col">
        <div className="relative">
          <Image
            src="/Shotgun.Fun_TeddyBear.png"
            alt="logo"
            width={196}
            height={196}
            className="absolute top-0 left-1/2 size-[104px] -translate-x-1/2 md:size-[195px] lg:size-[196px]"
          />

          <h1 className="font-funnel mx-auto mt-[84px] mb-12 w-[320px] text-center text-3xl font-semibold text-balance md:mt-[165px] md:mb-24 md:w-[509px] md:text-5xl">
            Everything you need to trade like an insider
          </h1>
        </div>

        <main className="mx-auto grid grid-cols-[repeat(1,310px)] gap-12 lg:grid-cols-[repeat(2,310px)] xl:gap-24 2xl:grid-cols-[repeat(3,310px)]">
          <FeatureCard
            icon={Smartphone}
            title="Trade On The Go"
            description="All the power now in your hands. The Telegram Bot gives you a fast, intuitive interface built for on-the-fly trading."
          />
          <FeatureCard
            icon={Currency}
            title=" Spot & Leverage"
            description="Trade spot or with leverage from a single, streamlined interface. Fast, flexible, and frictionless."
          />
          <FeatureCard
            icon={Rocket}
            title="Autopilot"
            description="Activate autopilot. Copy top traders instantly with one click, and share in their returns effortlessly."
          />
          <FeatureCard
            icon={Copy}
            title="Advanced Copy Trading"
            description="Make money on autopilot by copying profitable wallets, automatically optimize your porfolio with smart rebalancing"
          />
          <FeatureCard
            icon={Crosshair}
            title="Filter the Noise"
            description="Zero in on the traders that matter. Use advanced filters to match your strategy and make confident moves."
          />
          <FeatureCard
            icon={Clock}
            title="Real-Time Insights"
            description="Stay ahead with live data. Monitor trader activity, PNL, ROI and market behavior as it happens."
          />
        </main>
      </section>

      <section className="relative mx-auto my-[72px] flex w-full max-w-6xl flex-col lg:my-[60px] 2xl:my-[150px]">
        <div className="bg-primary relative w-full overflow-hidden rounded-md px-5 py-12 text-black md:px-12 lg:p-12">
          <div className="text-center md:w-3/4 md:text-left lg:w-8/12 2xl:w-1/2">
            <Image
              alt="logo"
              src="/Shotgun.Fun_Shotgun.png"
              width={580}
              height={580}
              className="absolute right-0 bottom-0 w-[176px] md:-right-16 md:-bottom-16 md:w-[350px] lg:-right-20 lg:-bottom-1/4 lg:w-[434px] lg:p-[60px] 2xl:w-[588px]"
            />

            <h1 className="font-funnel mb-5 text-3xl font-semibold lg:text-5xl">
              START EARNING REWARDS
            </h1>

            <p>Bring your friends. Copy top traders. Stack rewards.</p>
            <p>
              Get paid when others trade, just by sharing your referral link. Earn every time they
              trade.
            </p>

            <p className="mt-5 font-bold">Zero effort, real gains.</p>
          </div>
          <div className="mt-12 flex justify-center md:justify-start">
            <Button variant="secondary">ACCESS NOW</Button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Section3
