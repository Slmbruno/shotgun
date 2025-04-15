import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Copy,
  Crosshair,
  Currency,
  Mouse,
  Rocket,
} from "lucide-react"

import { FeatureCard } from "./components/FeatureCard"
import MarketLogo from "./components/MarketLogo"
import { Button, buttonVariants } from "./components/ui/button"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Trade like a pro",
}

function Home() {
  return (
    <div className="relative flex h-full w-screen flex-col overflow-hidden font-[family-name:var(--font-geist-sans)]">
      <section className="relative flex h-screen w-screen flex-col bg-[url(/Shotwithgun.jpg)] bg-cover bg-center">
        <header className="flex h-16 w-full items-center justify-between gap-[24px] px-16 py-12">
          <Image src="/Shotgun.Fun_Logo.svg" alt="logo" width={204} height={32} />

          <div className="flex items-center gap-5">
            <Link
              target="_blank"
              href="https://x.com/shotgun.fun"
              className={buttonVariants({ variant: "ghost", size: "icon" })}
            >
              <Image src="/X.svg" alt="logo" width={20} height={20} />
            </Link>
            <Link
              target="_blank"
              href="https://app.shotgun.fun"
              className={buttonVariants({ variant: "default" })}
            >
              ENTER APP
              <ArrowRight className="stroke-primary size-5" />
            </Link>
          </div>
        </header>

        <main className="relative top-1/10 flex flex-col 2xl:gap-10">
          <h1 className="via-primary mx-auto max-w-[90vw] bg-gradient-to-r from-[#00010000] to-[#00010000] bg-clip-text text-[10vw] font-semibold whitespace-nowrap text-transparent">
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
                <ArrowRight className="stroke-primary size-5" />
              </Button>
            </div>
          </div>
        </main>

        <footer className="relative mt-auto flex w-full items-end justify-between gap-[24px] px-16 py-12">
          <div className="mb-6 flex flex-col items-start">
            <MarketLogo name="dYdX" src="/DYDX-logo.png" />
            <MarketLogo name="Kwenta" src="/KWENTA-logo.png" className="z-10" />
            <MarketLogo name="GMX v2" src="/GMX_V2-logo.png" className="z-20" isLast />
          </div>

          <div className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center justify-center gap-3">
            <Mouse className="size-5" />
            <p className="text-lg font-medium">Explore our features</p>
          </div>
          <Button className="absolute right-32 !bg-transparent">
            DOCS <ArrowUpRight className="stroke-primary size-5" />
          </Button>
        </footer>
      </section>

      <div className="relative mx-auto flex h-screen w-full flex-col gap-40 bg-black pt-40 pb-48">
        <section className="relative mx-auto flex h-full max-w-6xl flex-col">
          <h1 className="mb-12 text-5xl font-semibold text-balance">
            Trade like you know what’s coming.
          </h1>

          <div className="relative flex h-full w-full gap-5 overflow-hidden">
            <div className="relative flex-1 overflow-hidden rounded-md border p-8">
              <div className="bg-primary/30 absolute bottom-0 left-1/2 size-[495px] -translate-x-1/2 rounded-full blur-[160px]" />

              <div className="flex justify-between">
                <div className="flex w-3/4 flex-col gap-3">
                  <h3 className="text-2xl font-bold">DISCOVER TOP TRADERS</h3>
                  <p className="text-muted-foreground">
                    Whether you’re a beginner or a seasoned trader, our data-rich terminal makes it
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
                width={680}
                height={440}
                className="absolute -right-12 -bottom-16"
              />
            </div>

            <div className="relative flex-1 overflow-hidden rounded-md border p-8">
              <div className="bg-primary/30 absolute bottom-0 left-1/2 size-[495px] -translate-x-1/2 rounded-full blur-[160px]" />

              <div className="flex justify-between">
                <div className="flex w-3/4 flex-col gap-3">
                  <h3 className="text-2xl font-bold">Copy their moves</h3>
                  <p className="text-muted-foreground">
                    Your trading sidekick, always on. Whether you're copying trades, or executing
                    your own. Do it all, on the go and on auto-pilot.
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
                className="absolute -bottom-[90%] left-5"
              />
            </div>
          </div>
        </section>
      </div>
      <div className="relative mx-auto flex w-screen flex-col gap-40 bg-white/5 pb-40">
        <section className="relative mx-auto flex w-full max-w-6xl flex-col">
          <Image
            src="/Shotgun.Fun_TeddyBear.png"
            alt="logo"
            width={196}
            height={196}
            className="absolute -top-1/14 left-1/2 -translate-x-1/2"
          />

          <header className="mx-auto mt-28 mb-24 w-2/3 text-center">
            <h1 className="text-6xl font-semibold text-balance">
              Everything you need to trade like an insider
            </h1>
          </header>

          <main className="grid grid-cols-3 gap-24">
            <FeatureCard
              icon={Rocket}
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

        <section className="relative mx-auto flex w-full max-w-6xl flex-col">
          <div className="bg-primary relative w-full overflow-hidden rounded-md p-12 text-black">
            <div className="w-1/2">
              <Image
                src="/Shotgun.Fun_Shotgun.png"
                alt="logo"
                width={580}
                height={580}
                className="absolute right-0 bottom-4"
              />

              <h1 className="mb-5 text-6xl font-semibold">Start Earning Rewards</h1>

              <p>
                Bring your friends. Copy top traders. Stack rewards. Get paid when others trade,
                just by sharing your referral link. Earn every time they trade.
              </p>

              <p className="font-bold">Zero effort, real gains.</p>
            </div>

            <Button className="mt-12" disabled>
              COMING SOON
            </Button>
          </div>
        </section>
      </div>

      <section className="relative mx-auto flex w-screen flex-col bg-white/5 px-16 py-14">
        <div className="bg-primary/10 absolute top-1/2 -left-16 size-[495px] -translate-y-1/2 rounded-full blur-[160px]" />

        <div className="flex flex-col gap-8">
          <h2 className="text-5xl font-semibold">WHO'S IT FOR?</h2>

          <div className="flex items-center gap-5">
            <div className="h-[287px] w-[317px] bg-white"></div>
            <div className="h-[287px] w-[317px] bg-white"></div>
            <div className="h-[287px] w-[317px] bg-white"></div>
            <div className="h-[287px] w-[317px] bg-white"></div>
            <div className="h-[287px] w-[317px] bg-white"></div>
          </div>
        </div>
      </section>

      <footer className="flex h-56 items-center justify-between px-16">
        <div>
          <h2 className="text-3xl font-bold">BUILT BY A TEAM OF DEFENS,</h2>
          <h2 className="text-3xl font-bold">DESIGNED TO GIVE YOU AN EDGE.</h2>
        </div>

        <div className="flex items-center gap-5">
          <Link
            target="_blank"
            href="https://x.com/shotgun.fun"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Image src="/X.svg" alt="logo" width={20} height={20} />
          </Link>
          <Link
            target="_blank"
            href="https://app.shotgun.fun"
            className={buttonVariants({ variant: "default" })}
          >
            ENTER APP
            <ArrowRight className="stroke-primary size-5" />
          </Link>
        </div>
      </footer>
    </div>
  )
}

export default Home
