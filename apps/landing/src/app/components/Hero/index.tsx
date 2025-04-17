import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mouse } from "lucide-react"

import { Button } from "../ui/Button"
import MarketLogo from "./MarketLogo"

const Hero = () => {
  return (
    <section className="relative flex h-svh w-svw flex-col bg-[url(/Hero/640_1000.jpg)] bg-cover bg-center bg-repeat-space px-3 py-4 md:bg-[url(/Hero/640_800.jpg)] lg:bg-[url(/Hero/1536_1024.jpg)] lg:p-12 2xl:bg-[url(/Hero/4k_2667.jpg)]">
      <header className="flex w-full items-center justify-between gap-[24px]">
        <Image
          src="/Shotgun.Fun_Logo.svg"
          alt="logo"
          width={204}
          height={32}
          className="w-[128px] lg:w-[204px]"
        />

        <div className="flex items-center gap-5">
          <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
            <Link target="_blank" href="https://x.com/shotgundotfun">
              <Image src="/X.svg" alt="logo" width={20} height={20} />
            </Link>
          </Button>

          <Link
            target="_blank"
            href="https://app.shotgun.fun"
            className="group relative inline-flex h-10 items-center justify-start gap-2 overflow-hidden rounded-md bg-[#FAFAFA0D] px-4 py-2"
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

      <main className="relative top-[5%] flex flex-col gap-5 md:top-1/10 lg:gap-9 2xl:gap-12">
        <h1 className="via-primary font-funnel mx-auto max-w-[90vw] bg-linear-[90deg,var(--background)_0%,var(--primary)_15%,var(--primary)_85%,var(--background)_100%] bg-clip-text text-[10vw] leading-none font-semibold whitespace-nowrap text-transparent lg:text-[10vw]">
          TRADE LIKE a PRO
        </h1>

        <div className="flex flex-col gap-7 px-10 md:gap-10 md:px-14 lg:gap-12 lg:px-14 xl:px-28">
          <div className="flex w-full flex-col gap-6 text-xs md:flex-row lg:text-lg">
            <p className="text-muted-foreground w-2/3 max-w-[180px] flex-1">
              <span className="font-extrabold">THE COPY TRADING TERMINAL</span> OF WEB3
            </p>

            <p className="text-muted-foreground w-1/3 max-w-[118px] flex-1 text-left">
              <span className="font-extrabold">PROFIT</span> LIKE AN INSIDER
            </p>
          </div>

          <div className="hidden gap-4 md:flex">
            <Button>
              START TRADING
              <ArrowRight className="stroke-primary size-5" />
            </Button>
          </div>
        </div>
      </main>

      <footer className="relative mt-auto flex w-full items-end justify-between gap-[24px]">
        <div className="mb-6 flex flex-col items-start">
          <MarketLogo name="dYdX" src="/DYDX-logo.png" />
          <MarketLogo name="Kwenta" src="/KWENTA-logo.png" className="z-10" />
          <MarketLogo name="GMX v2" src="/GMX_V2-logo.png" className="z-20" isLast />
        </div>

        <div className="absolute left-1/2 hidden -translate-x-1/2 flex-col items-center justify-center gap-3 lg:flex">
          <Mouse className="size-5" />
          <p className="text-lg font-medium">Explore our features</p>
        </div>

        <Button variant="ghost" className="right-32" disabled>
          DOCS <ArrowUpRight className="stroke-primary size-5" />
        </Button>
      </footer>
    </section>
  )
}

export default Hero
