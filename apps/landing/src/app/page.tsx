import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Route } from "lucide-react"

import MarketLogo from "./components/MarketLogo"
import Button from "./components/ui/Button"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Trade like a pro",
}

function Home() {
  return (
   
      <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[url(/Shotwithgun.jpg)] bg-cover bg-center font-[family-name:var(--font-geist-sans)]">
        <header className="flex h-16 w-full items-center justify-between gap-[24px] px-16 py-12">
          <Image src="/Shotgun.Fun_Logo.svg" alt="logo" width={204} height={32} />

          <div className="flex items-center gap-5">
            <Image src="/Medium.svg" alt="logo" width={20} height={20} />
            <Image src="/X.svg" alt="logo" width={20} height={20} />
            <Link
              target="_blank"
              href="https://app.shotgun.fun"
              className="flex items-center gap-2 rounded-full bg-[#222223] px-7 py-4 font-medium"
            >
              ENTER APP
              <ArrowRight className="size-5 stroke-[#9AFF1C]" />
            </Link>
          </div>
        </header>

        <main className="relative top-1/10 flex flex-col 2xl:gap-10">
          <h1 className="mx-auto max-w-[90vw] bg-gradient-to-r from-[#00010000] via-[#9AFF1C] to-[#00010000] bg-clip-text text-[10vw] font-semibold whitespace-nowrap text-transparent">
            TRADE LIKE A PRO
          </h1>

          <div className="mx-auto w-2/3 gap-10">
            <div className="flex gap-5">
              <p className="max-w-3xs text-[#B2BAC7]">
                <span className="font-semibold">FIND TRADERS</span> ON THE TERMINAL
              </p>
              <p className="max-w-3xs text-[#B2BAC7]">
                <span className="font-semibold">COPY TRADES</span> WITH THE TELEGRAM BOT
              </p>
            </div>

            <div className="mx-auto mt-12 flex gap-4">
              <Button>
                START TRADING
                <ArrowRight className="size-5 stroke-[#9AFF1C]" />
              </Button>
            </div>
          </div>
        </main>

        <footer className="relative mt-auto flex w-full items-end justify-between gap-[24px] px-16 py-12">
          <Button>
            OUR ROADMAP <Route className="size-5 stroke-[#9AFF1C]" />
          </Button>

          <Button className="absolute right-32 !bg-transparent">
            DOCS <ArrowUpRight className="size-5 stroke-[#9AFF1C]" />
          </Button>

          <div className="mb-6 flex flex-col items-end">
            <MarketLogo name="DYDX" src="/DYDX-logo.png" />
            <MarketLogo name="KWENTA" src="/KWENTA-logo.png" className="z-10" />
            <MarketLogo name="GMX V2" src="/GMX_V2-logo.png" className="z-20" isLast />
          </div>
        </footer>
      </div>
  )
}

export default Home
