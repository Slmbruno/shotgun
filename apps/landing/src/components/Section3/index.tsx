import React from "react"
import Image from "next/image"
import { Clock, Copy, Crosshair, Currency, EyeOff, Zap } from "lucide-react"

import AuthDialog from "../AuthDialog"
import Button from "../ui/Button"
import { DialogTrigger } from "../ui/Dialog"
import { FeatureCard } from "./FeatureCard"

const Section3 = ({ referralCode }: { referralCode?: string }) => {
  return (
    <>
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

        <main className="mx-auto grid grid-cols-[repeat(1,310px)] gap-12 md:grid-cols-[repeat(2,310px)] xl:gap-24 2xl:grid-cols-[repeat(3,310px)]">
          <FeatureCard
            icon={Zap}
            title="Fastest Execution"
            description="Be the king of the trenches. With our execution you’ll snipe all the best tokens before everyone else."
          />
          <FeatureCard
            icon={Currency}
            title=" Spot & Leverage"
            description="Trade spot and perps from a single platform. From punting memes to bluechips in size, we got you covered."
          />
          <FeatureCard
            icon={EyeOff}
            title="Hide Wallets"
            description="Stay ahead and make sure others aren't following your moves. Shield your trades."
          />
          <FeatureCard
            icon={Copy}
            title="Advanced Copy Trading"
            description="Make money on autopilot by copying profitable wallets and optimise your portfolio with smart rebalancing."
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

      <section className="relative mx-auto flex w-full max-w-6xl flex-col px-8 lg:px-32 xl:px-0">
        <div className="bg-primary relative flex w-full flex-col gap-7 overflow-clip rounded-md px-8 py-7 pb-24 text-center text-black md:flex-row md:overflow-visible md:px-8 md:pt-36 md:pb-11 md:text-start lg:px-11 xl:gap-0 xl:gap-20 xl:px-[70px] xl:py-20 xl:pt-48 xl:pb-20">
          <Image
            alt="logo"
            src="/Shotgun.Fun_Shotgun.png"
            width={415}
            height={415}
            className="absolute -bottom-4 left-0 w-[136px] scale-x-[-1] md:-top-2 md:bottom-0 md:w-[220px] lg:w-[280px] xl:w-[415px]"
          />

          <h1 className="font-funnel text-4xl font-semibold md:mt-auto md:text-6xl lg:w-1/2 xl:w-2/3">
            Share your referral & get discounts.
          </h1>

          <div className="flex flex-col gap-5 md:mt-auto md:text-base lg:w-1/2 lg:text-lg xl:w-1/3">
            <p className="font-medium text-balance">
              Bring your friends. Get rewards. Get paid when others trade, just by sharing your
              referral link.
              <br />
              <br />
              <span className="font-bold">Zero effort, real gains.</span>
            </p>

            <AuthDialog referralCode={referralCode}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="mx-auto w-fit bg-black! px-[30px] text-sm font-bold text-white! md:mx-0"
                >
                  Join Now
                </Button>
              </DialogTrigger>
            </AuthDialog>
          </div>
        </div>
      </section>
    </>
  )
}

export default Section3
