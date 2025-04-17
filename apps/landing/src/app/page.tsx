import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Clock, Copy, Crosshair, Currency, Rocket } from "lucide-react"

import { FeatureCard } from "./components/FeatureCard"
import Hero from "./components/Hero"
import { Button, buttonVariants } from "./components/ui/Button"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Trade like a pro",
}

const Tag = ({ name }: { name: string }) => {
  return (
    <div className="bg-primary relative mt-2 grid h-10 place-content-center rounded-full px-5 text-black peer-hover:visible lg:invisible">
      <div className="bg-primary absolute -top-[8px] left-1/2 size-5 -translate-x-1/2 rotate-45 rounded-sm" />
      <p className="text-center font-bold whitespace-nowrap">{name}</p>
    </div>
  )
}

function Home() {
  return (
    <div className="relative flex h-full min-h-svh w-full flex-col overflow-hidden font-[family-name:var(--font-geist-sans)]">
      <Hero />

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
        </div>
      </section>

      <div className="relative mx-auto flex w-screen flex-col gap-40 px-4 pb-40 lg:px-0">
        <section className="relative mx-auto flex w-full max-w-6xl flex-col">
          <Image
            src="/Shotgun.Fun_TeddyBear.png"
            alt="logo"
            width={196}
            height={196}
            className="absolute -top-1/14 left-1/2 size-[104px] -translate-x-1/2 lg:size-[196px]"
          />

          <header className="mx-auto mt-28 mb-24 text-center lg:w-2/3">
            <h1 className="font-funnel text-3xl font-semibold text-balance lg:text-6xl">
              Everything you need to trade like an insider
            </h1>
          </header>

          <main className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-24">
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
          <div className="bg-primary relative w-full overflow-hidden rounded-md px-10 py-6 text-black lg:p-12">
            <div className="text-center text-balance lg:w-1/2 lg:text-left">
              <Image
                alt="logo"
                src="/Shotgun.Fun_Shotgun.png"
                width={580}
                height={580}
                className="absolute top-1/2 right-0 size-56 lg:size-[580px] lg:-translate-y-1/2"
              />

              <h1 className="font-funnel mb-5 text-3xl font-semibold lg:text-6xl">
                START EARNING REWARDS
              </h1>

              <p>Bring your friends. Copy top traders. Stack rewards.</p>
              <p>
                Get paid when others trade, just by sharing your referral link. Earn every time they
                trade.
              </p>

              <p className="mt-8 font-bold">Zero effort, real gains.</p>
            </div>
            <div className="flex justify-center lg:justify-start">
              <Button className="mt-12" disabled>
                COMING SOON
              </Button>
            </div>
          </div>
        </section>
      </div>

      <section className="relative mx-auto flex max-w-screen flex-col px-4 lg:max-w-7xl lg:px-16 lg:py-14">
        <div className="bg-primary/10 absolute top-1/2 -left-16 size-[495px] -translate-y-1/2 rounded-full blur-[160px]" />

        <div className="flex flex-col gap-8">
          <h2 className="font-funnel text-3xl font-semibold lg:text-5xl">Shotgun is for...</h2>

          <div className="scrollbar-hide flex items-center gap-5 overflow-x-auto">
            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Degen_Cat.png"
                width={281}
                height={250}
                alt="Degen Cat"
                className="peer hover:grayscale-0 lg:grayscale"
              />

              <Tag name="THE DEGEN" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Newbie_Cat.png"
                width={281}
                height={250}
                alt="Newbie Cat"
                className="peer hover:grayscale-0 lg:grayscale"
              />
              <Tag name="NEWBIE" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/EdgeFunder_Cat.png"
                width={281}
                height={250}
                alt="Edge Funder Cat"
                className="peer hover:grayscale-0 lg:grayscale"
              />
              <Tag name="THE EDGE FUNDER" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/You_Cat.png"
                width={281}
                height={250}
                alt="You Cat"
                className="peer hover:grayscale-0 lg:grayscale"
              />
              <Tag name="YOU" />
            </div>
          </div>
        </div>

        <div className="bg-primary mt-8 h-[2px] w-full" />
      </section>

      <footer className="mx-auto mt-16 flex h-56 max-w-7xl flex-col items-center gap-12 pb-12 lg:mt-0 lg:flex-row lg:justify-between lg:px-16 lg:pb-0">
        <h2 className="font-funnel max-w-56 text-center text-2xl font-bold lg:max-w-max lg:text-left lg:text-3xl">
          Call shotgun and start trading.
        </h2>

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
