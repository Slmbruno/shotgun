import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import Hero from "./components/Hero"
import Section2 from "./components/Section2"
import Section3 from "./components/Section3"

import "./components/Section3/FeatureCard"

import { buttonVariants } from "./components/ui/Button"

export const metadata: Metadata = {
  title: "Shotgun.fun",
  description: "Trade like a pro",
  keywords: [
    "Shotgun.fun",
    "Shotgun",
    "fun",
    "gun",
    "shot",
    "gunfun",
    "Trading",
    "Terminal",
    "Copy Trade",
  ],
  openGraph: {
    type: "website",
    siteName: "Shotgun.fun",
    title: "Shotgun.fun",
    description: "Shotgun.fun",
    url: "https://app.shotgun.fun",
    images: [{ url: "https://app.shotgun.fun/Shotgun.Fun_Thumbnail.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shotgun.fun",
    description: "Shotgun.fun",
    creator: "@shotgundotfun",
    site: "https://x.com/shotgundotfun",
    images: [{ url: "https://app.shotgun.fun/Shotgun.Fun_Thumbnail.jpg" }],
  },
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
      <Section2 />
      <Section3 />

      <section className="relative mx-auto flex w-full max-w-6xl flex-col px-4 lg:px-0 lg:py-14">
        <div className="bg-primary/10 absolute top-1/2 -left-16 size-[495px] -translate-y-1/2 rounded-full blur-[160px]" />

        <div className="flex flex-col gap-10">
          <h2 className="font-funnel text-3xl font-semibold md:text-5xl 2xl:text-6xl">
            Shotgun is for...
          </h2>

          <div className="scrollbar-hide flex items-center gap-5 overflow-x-auto">
            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/Degen_Cat.jpg"
                width={281}
                height={250}
                alt="Degen Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[250px] lg:grayscale"
              />

              <Tag name="THE DEGEN" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/Newbie_Cat.jpg"
                width={281}
                height={250}
                alt="Newbie Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[250px] lg:grayscale"
              />
              <Tag name="NEWBIE" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/Hedge_Fund_Cat.jpg"
                width={281}
                height={250}
                alt="Hedge Funder Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[250px] lg:grayscale"
              />
              <Tag name="THE HEDGE FUNDER" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/You_Cat.jpg"
                width={281}
                height={250}
                alt="You Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[250px] lg:grayscale"
              />
              <Tag name="YOU" />
            </div>
          </div>
        </div>

        <div className="bg-primary mt-8 h-[2px] w-full" />
      </section>

      <footer className="mx-auto mt-12 flex h-56 w-full max-w-6xl flex-col items-center gap-10 px-3 md:flex-row md:justify-between lg:mt-0 lg:px-0">
        <h2 className="font-funnel w-[228px] text-center text-2xl font-bold md:max-w-max md:text-left">
          Call shotgun and start trading.
        </h2>

        <div className="flex items-center gap-5">
          <Link
            target="_blank"
            href="https://x.com/shotgundotfun"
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
