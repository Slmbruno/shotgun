import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mouse } from "lucide-react"

import { Button } from "../ui/Button"
import MarketLogo from "./MarketLogo"

const Hero = () => {
  return (
    <section className="relative flex h-screen w-screen flex-col bg-[url(/Hero/640_1000.jpg)] bg-center bg-repeat-space lg:bg-[url(/Hero/1536_1024.jpg)] lg:bg-cover">
      <header className="flex h-16 w-full items-center justify-between gap-[24px] px-3 py-4 lg:px-16 lg:py-12">
        <Image
          src="/Shotgun.Fun_Logo.svg"
          alt="logo"
          width={204}
          height={32}
          className="w-[128px] lg:w-[204px]"
        />

        <div className="flex items-center gap-5">
          <Button asChild variant="ghost" size="icon" className="hidden lg:block">
            <Link target="_blank" href="https://x.com/shotgun.fun">
              <Image src="/X.svg" alt="logo" width={20} height={20} />
            </Link>
          </Button>

          <Link
            target="_blank"
            href="https://app.shotgun.fun"
            className="group relative inline-block inline-flex h-10 items-center justify-start gap-2 overflow-hidden rounded-md bg-[#FAFAFA0D] px-4 py-2"
          >
            {/* <span className="bg-primary absolute top-0 left-0 h-32 w-32 translate-x-12 -translate-y-2 opacity-[3%]"></span> */}
            <span className="bg-primary absolute top-0 left-0 -mt-1 h-48 w-48 -translate-x-56 -translate-y-24 opacity-100 transition-all duration-500 ease-in-out group-hover:-translate-x-8"></span>
            <span className="relative w-full text-left text-sm font-semibold text-white transition-colors duration-200 ease-in-out group-hover:text-[#090909]">
              ENTER APP
            </span>
            <ArrowRight className="stroke-primary relative size-5 group-hover:stroke-[#090909]" />

            <span className="absolute inset-0 rounded-full"></span>
          </Link>
        </div>
      </header>

      <main className="relative top-[3%] flex flex-col lg:top-1/10">
        <h1 className="via-primary font-funnel mx-auto max-w-[90vw] bg-linear-[90deg,var(--background)_0%,var(--primary)_15%,var(--primary)_85%,var(--background)_100%] bg-clip-text text-[10vw] font-semibold whitespace-nowrap text-transparent lg:text-[12vw]">
          TRADE LIKE a PRO
        </h1>

        <div className="p-10 lg:mx-auto lg:w-2/3 lg:gap-10 lg:p-0">
          <div className="flex w-full flex-col gap-6 text-xs lg:flex-row lg:text-lg">
            <p className="text-muted-foreground w-2/3 flex-1 text-balance lg:max-w-sm">
              <span className="font-extrabold">FOLLOW HIGH PERFORMANCE WALLETS</span> AND COPY THEIR
              MOVES EFFORTLESSLY.
            </p>

            <p className="pl-1/2 text-muted-foreground ml-auto w-1/3 flex-1 text-left text-balance lg:max-w-3xs">
              <span className="font-extrabold">START EARNING </span> LIKE TOP TRADERS.
            </p>
          </div>

          <div className="mx-auto mt-12 hidden gap-4 lg:flex">
            <Button>
              START TRADING
              <ArrowRight className="stroke-primary size-5" />
            </Button>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto flex w-full items-end justify-between gap-[24px] lg:px-16 lg:py-12">
        <div className="mb-6 flex flex-col items-start">
          <MarketLogo name="dYdX" src="/DYDX-logo.png" />
          <MarketLogo name="Kwenta" src="/KWENTA-logo.png" className="z-10" />
          <MarketLogo name="GMX v2" src="/GMX_V2-logo.png" className="z-20" isLast />
        </div>

        <div className="absolute left-1/2 hidden -translate-x-1/2 flex-col items-center justify-center gap-3 lg:flex">
          <Mouse className="size-5" />
          <p className="text-lg font-medium">Explore our features</p>
        </div>

        <Button className="right-32 !bg-transparent lg:absolute" disabled>
          DOCS <ArrowUpRight className="stroke-primary size-5" />
        </Button>
      </footer>
    </section>
  )
}

export default Hero
