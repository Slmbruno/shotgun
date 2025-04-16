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
import { Button, buttonVariants } from "./components/ui/Button"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Trade like a pro",
}

const Tag = ({ name }: { name: string }) => {
  return (
    <div className="bg-primary invisible relative mt-2 grid h-10 place-content-center rounded-full px-5 text-black peer-hover:visible">
      <div className="bg-primary absolute -top-[8px] left-1/2 size-5 -translate-x-1/2 rotate-45 rounded-sm" />
      <p className="text-center font-bold whitespace-nowrap">{name}</p>
    </div>
  )
}

function Home() {
  return (
    <div className="relative flex h-full w-screen flex-col overflow-hidden font-[family-name:var(--font-geist-sans)]">
      <section className="relative flex h-screen w-screen flex-col bg-[url(/Shotwithgun.jpg)] bg-cover bg-center">
        <header className="flex h-16 w-full items-center justify-between gap-[24px] px-16 py-12">
          <Image src="/Shotgun.Fun_Logo.svg" alt="logo" width={204} height={32} />

          <div className="flex items-center gap-5">
            <Button asChild variant="ghost" size="icon">
              <Link target="_blank" href="https://x.com/shotgun.fun">
                <Image src="/X.svg" alt="logo" width={20} height={20} />
              </Link>
            </Button>

            <Link
              target="_blank"
              href="https://app.shotgun.fun"
              className="group relative inline-block inline-flex h-10 items-center justify-start gap-2 overflow-hidden rounded-md bg-[#222223] px-4 py-2"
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

        <main className="relative top-1/10 flex flex-col">
          <h1 className="via-primary font-funnel mx-auto max-w-[90vw] bg-linear-[90deg,var(--background)_0%,var(--primary)_15%,var(--primary)_85%,var(--background)_100%] bg-clip-text text-[10vw] font-semibold whitespace-nowrap text-transparent">
            TRADE LIKE a PRO
          </h1>

          <div className="mx-auto w-2/3 gap-10">
            <div className="flex w-full gap-5 text-lg">
              <p className="text-muted-foreground max-w-sm flex-1">
                <span className="font-extrabold">FOLLOW HIGH PERFORMANCE WALLETS</span> AND COPY
                THEIR MOVES EFFORTLESSLY.
              </p>
              <p className="text-muted-foreground max-w-3xs flex-1">
                <span className="font-extrabold">START EARNING </span> LIKE TOP TRADERS.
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

      <div className="relative mx-auto flex min-h-screen w-full flex-col gap-40 pt-40 pb-48">
        <section className="relative mx-auto flex h-full max-w-6xl flex-col">
          <h1 className="font-funnel mb-12 text-5xl font-semibold text-balance">
            Trade like you know what's coming.
          </h1>

          <div className="relative flex h-[520px] w-full gap-5 overflow-hidden">
            <div className="relative h-full flex-1 overflow-hidden rounded-md border p-8">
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

            <div className="relative h-full max-w-7xl flex-1 overflow-hidden rounded-md border p-8">
              <div className="bg-primary/30 absolute bottom-0 left-1/2 size-[495px] -translate-x-1/2 rounded-full blur-[160px]" />

              <div className="flex justify-between">
                <div className="flex w-3/4 flex-col gap-3">
                  <h3 className="font-funnel text-2xl font-bold">COPY THEIR MOVES</h3>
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
                className="absolute -bottom-0 left-1/2 -translate-x-1/2"
              />
            </div>
          </div>
        </section>
      </div>
      <div className="relative mx-auto flex w-screen flex-col gap-40 pb-40">
        <section className="relative mx-auto flex w-full max-w-6xl flex-col">
          <Image
            src="/Shotgun.Fun_TeddyBear.png"
            alt="logo"
            width={196}
            height={196}
            className="absolute -top-1/14 left-1/2 -translate-x-1/2"
          />

          <header className="mx-auto mt-28 mb-24 w-2/3 text-center">
            <h1 className="font-funnel text-6xl font-semibold text-balance">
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
                className="absolute top-1/2 right-0 -translate-y-1/2"
              />

              <h1 className="font-funnel font-funnel mb-5 text-6xl font-semibold">
                Start Earning Rewards
              </h1>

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

      <section className="relative mx-auto flex w-7xl flex-col px-16 py-14">
        <div className="bg-primary/10 absolute top-1/2 -left-16 size-[495px] -translate-y-1/2 rounded-full blur-[160px]" />

        <div className="flex flex-col gap-8">
          <h2 className="font-funnel text-5xl font-semibold">Shotgun is for...</h2>

          <div className="flex items-center gap-5">
            <div className="relative flex flex-col items-center">
              <Image
                src="/Degen_Cat.png"
                width={281}
                height={250}
                alt="Degen Cat"
                className="peer grayscale hover:grayscale-0"
              />

              <Tag name="THE DEGEN" />
            </div>

            <div className="relative flex flex-col items-center">
              <Image
                className="peer grayscale hover:grayscale-0"
                src="/Newbie_Cat.png"
                width={281}
                height={250}
                alt="Degen Cat"
              />
              <Tag name="NEWBIE" />
            </div>

            <div className="relative flex flex-col items-center">
              <Image
                className="peer grayscale hover:grayscale-0"
                src="/EdgeFunder_Cat.png"
                width={281}
                height={250}
                alt="DEGEN CAT"
              />
              <Tag name="THE EDGE FUNDER" />
            </div>

            <div className="relative flex flex-col items-center">
              <Image
                className="peer grayscale hover:grayscale-0"
                src="/You_Cat.png"
                width={281}
                height={250}
                alt="Degen Cat"
              />
              <Tag name="YOU" />
            </div>
          </div>
        </div>
        <div className="bg-primary mt-8 h-[2px] w-full" />
      </section>

      <footer className="mx-auto flex h-56 w-7xl items-center justify-between px-16">
        <h2 className="font-funnel text-3xl font-bold">Call shotgun and start trading.</h2>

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
