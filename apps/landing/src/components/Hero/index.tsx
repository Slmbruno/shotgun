import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Mouse, User2 } from "lucide-react"

import { useWaitingListQuery } from "~/hooks"

import { cn } from "@shotgun/utils"

import { useAuth } from "~/context/AuthContext"
import { env } from "~/env"
import AuthDialog from "../AuthDialog"
import Header from "../Header"
import Button, { buttonVariants } from "../ui/Button"
import { DialogTrigger } from "../ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"
import MarketLogo from "./MarketLogo"

const EnterAppButton = ({ className }: { className?: string }) => {
  const { authToken } = useAuth()

  return (
    <Link href={`${env.NEXT_PUBLIC_APP_URL}?access_token=${authToken}`}>
      <button
        className={cn(
          "group relative inline-flex h-10 w-fit cursor-pointer items-center justify-start gap-2 overflow-hidden rounded-md bg-[#FAFAFA0D] px-4 py-2",
          className
        )}
      >
        <span className="bg-primary absolute top-0 -left-2 -mt-1 h-48 w-60 -translate-x-60 -translate-y-24 opacity-100 transition-all duration-500 ease-in-out group-hover:-translate-x-8"></span>
        <span className="text-foreground relative w-full text-left text-sm font-semibold transition-colors duration-200 ease-in-out group-hover:text-[#090909]">
          ENTER APP
        </span>

        <ArrowRight className="stroke-primary relative size-5 group-hover:stroke-[#090909]" />

        <span className="absolute inset-0 rounded-full"></span>
      </button>
    </Link>
  )
}

export const WaitlistButton = ({
  header = false,
  className,
}: {
  header?: boolean
  className?: string
}) => {
  const { authToken, isAlpha } = useAuth()

  const { data: waitingListData } = useWaitingListQuery(authToken)

  if (isAlpha) {
    return <EnterAppButton className={className} />
  }

  return (
    <Link href="/waitlist">
      {header ? (
        <Button variant="secondary" className={className}>
          <User2 className="stroke-primary size-4" />
          <span className="font-semibold">#{waitingListData?.position}</span>
        </Button>
      ) : (
        <Button variant="white" className={className}>
          JOIN NOW
        </Button>
      )}
    </Link>
  )
}

const Hero = ({ referralCode }: { referralCode?: string }) => {
  const { isAuthenticated } = useAuth()

  return (
    <section className="relative flex h-svh w-svw flex-col bg-[url(/Hero/LP_Mobile.jpg)] bg-cover bg-center bg-repeat-space px-3 py-4 lg:bg-[url(/Hero/LP_Main.jpg)] lg:p-12">
      <Header referralCode={referralCode} />

      <main className="relative m-auto flex w-full max-w-6xl flex-col gap-5 px-10 text-center md:gap-7 md:text-left lg:gap-8">
        {/* <h1 className="via-primary font-funnel mx-auto max-w-[90vw] bg-linear-[90deg,var(--background)_0%,var(--primary)_15%,var(--primary)_85%,var(--background)_100%] bg-clip-text text-[10vw] leading-none font-semibold whitespace-nowrap text-transparent lg:text-[10vw]"> */}
        {/* <div className="from-primary/20 animate-border shadow-primary/10 mb-10 w-fit rounded-full bg-gradient-to-r to-transparent p-px shadow-[0_0_10px_0_rgba(var(--primary),_0.5)] backdrop-blur-lg">
          <div className="text-muted-foreground flex w-fit items-center gap-2 rounded-full bg-[#171717] px-8 py-2 font-medium">
            Built for insiders. Unlocked for you. <Sparkles className="stroke-primary" />
          </div>
        </div> */}

        <h1 className="font-funnel text-primary text-[16vw] leading-none font-semibold whitespace-nowrap md:text-[10vw] lg:text-[7vw]">
          <span className="text-foreground">Trade</span> <br /> Like a Pro
        </h1>

        <p className="text-accent-foreground lg:text-2xl">Find top traders. Copy their profits.</p>

        {isAuthenticated ? (
          <WaitlistButton />
        ) : (
          <AuthDialog referralCode={referralCode}>
            <DialogTrigger asChild>
              <Button variant="white" className="w-fit">
                JOIN NOW
              </Button>
            </DialogTrigger>
          </AuthDialog>
        )}

        <div className="mt-10 w-fit space-y-3.5">
          <div className="from-primary/20 animate-border shadow-primary/10 w-fit rounded-full bg-gradient-to-r to-transparent p-px shadow-[0_0_10px_0_rgba(var(--primary),_0.5)] backdrop-blur-lg">
            <div className="text-muted-foreground flex w-fit items-center gap-2 rounded-full bg-[#171717] px-8 py-2 font-medium">
              <p className="text-lg">Backed by</p>
              <Image
                src="/pulsar-logo-default.svg"
                alt="pulsar-logo"
                className="cursor-pointer"
                width={100}
                height={28}
              />
            </div>
          </div>
          <p className="text-foreground/30 w-full text-center text-xs">
            *Kidding. We also built Pulsar.Finance.
          </p>
        </div>
      </main>

      <footer className="relative mt-auto flex w-full items-end justify-between gap-[24px]">
        <Tooltip>
          <TooltipTrigger>
            <div
              className={cn(buttonVariants({ variant: "ghost" }), "right-32 hover:bg-transparent!")}
            >
              DOCS <ArrowUpRight className="stroke-primary size-5" />
            </div>
          </TooltipTrigger>

          <TooltipContent>
            <p>Coming soon</p>
          </TooltipContent>
        </Tooltip>

        <div className="absolute left-1/2 hidden -translate-x-1/2 flex-col items-center justify-center gap-3 lg:flex">
          <Mouse className="size-5" />
          <p className="text-lg font-medium">Explore our features</p>
        </div>

        <div className="absolute right-0 mb-6 flex flex-col items-end">
          <MarketLogo name="Moonshot" src="/markets/moonshot.jpg" />
          <MarketLogo name="Meteora" src="/markets/meteora.jpg" />
          <MarketLogo name="dYdX" src="/markets/dydx.jpg" />
          <MarketLogo name="Synthetix" src="/markets/synthetix.png" />
          <MarketLogo name="GMX" src="/markets/gmx.jpg" />
          <MarketLogo name="Jito" src="/markets/jito.jpg" />
          <MarketLogo name="Jupiter" src="/markets/jupiter.jpg" />
          <MarketLogo name="Pumpdotfun" src="/markets/pumpfun.jpg" />
          <MarketLogo name="Hyperliquid" src="/markets/hyperliquid.png" isLast />
        </div>
      </footer>
    </section>
  )
}

export default Hero
