"use client"

import Image from "next/image"
import Link from "next/link"

import Hero, { WaitlistButton } from "../components/Hero"
import Section2 from "../components/Section2"
import Section3 from "../components/Section3"

import "../components/Section3/FeatureCard"

import DiscordIcon from "public/socials/DiscordIcon"
import TelegramIcon from "public/socials/TelegramIcon"
import XIcon from "public/socials/XIcon"

import Button, { buttonVariants } from "../components/ui/Button"
import AuthDialog from "~/components/AuthDialog"
import Section1 from "~/components/Section1"
import { DialogTrigger } from "~/components/ui/Dialog"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"

import { useAuth } from "~/context/AuthContext"

const Tag = ({ name }: { name: string }) => {
  return (
    <div className="bg-primary relative mt-2 grid h-10 place-content-center rounded-full px-5 text-black peer-hover:visible lg:invisible">
      <div className="bg-primary absolute -top-[8px] left-1/2 size-5 -translate-x-1/2 rotate-45 rounded-sm" />
      <p className="text-center font-bold whitespace-nowrap">{name}</p>
    </div>
  )
}

function HomePageClient({ referralCode }: { referralCode?: string }) {
  const { isAuthenticated, isLoading } = useAuth()

  return (
    <div className="relative flex h-full min-h-svh w-full flex-col gap-28 overflow-hidden font-[family-name:var(--font-geist-sans)] lg:gap-36 xl:gap-44">
      <Hero referralCode={referralCode} />
      <Section1 referralCode={referralCode} />
      <Section2 />
      <Section3 referralCode={referralCode} />

      <section className="relative mx-auto flex w-full max-w-6xl flex-col px-4 lg:px-0 lg:py-14">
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
                className="peer w-[240px] hover:grayscale-0 lg:w-[272px] lg:grayscale"
              />

              <Tag name="THE DEGEN" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/Newbie_Cat.jpg"
                width={281}
                height={250}
                alt="Newbie Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[272px] lg:grayscale"
              />
              <Tag name="THE NEWBIE" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/Hedge_Fund_Cat.jpg"
                width={281}
                height={250}
                alt="Hedge Funder Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[272px] lg:grayscale"
              />
              <Tag name="THE HEDGE FUNDER" />
            </div>

            <div className="relative flex shrink-0 flex-col items-center">
              <Image
                src="/Cats/You_Cat.jpg"
                width={281}
                height={250}
                alt="You Cat"
                className="peer w-[240px] hover:grayscale-0 lg:w-[272px] lg:grayscale"
              />
              <Tag name="YOU" />
            </div>
          </div>
        </div>

        <div className="bg-primary mt-8 h-[2px] w-full" />

        <footer className="mx-auto mt-12 flex h-56 w-full max-w-6xl flex-col items-center gap-10 px-3 md:flex-row md:justify-between lg:mt-0 lg:px-0">
          <div className="flex flex-col items-start gap-10">
            <h2 className="font-funnel w-[228px] text-center text-2xl font-bold md:max-w-max md:text-left">
              Call shotgun and start trading.
            </h2>

            <p>©2025 Shotgun.Fun. All rights reserved.</p>
          </div>

          <div className="flex flex-col items-end gap-10">
            <div className="flex items-center gap-5">
              <Link
                target="_blank"
                href={SOCIAL_LINKS.DISCORD}
                className={buttonVariants({ variant: "ghost", size: "icon" })}
              >
                <DiscordIcon className="fill-foreground-secondary size-5" />
              </Link>
              <Link
                target="_blank"
                href={SOCIAL_LINKS.TWITTER}
                className={buttonVariants({ variant: "ghost", size: "icon" })}
              >
                <XIcon className="fill-secondary-foreground size-5" />
              </Link>
              <Link
                target="_blank"
                href={SOCIAL_LINKS.TWITTER}
                className={buttonVariants({ variant: "ghost", size: "icon" })}
              >
                <TelegramIcon className="fill-secondary-foreground size-5" />
              </Link>

              {isLoading ? (
                <div className="h-10 w-fit animate-pulse rounded bg-gray-300" />
              ) : isAuthenticated ? (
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
            </div>

            <div className="flex flex-col justify-center">
              <Link
                className="text-text-muted! hover:text-foreground! text-center underline!"
                rel="noopener noreferrer"
                href="/privacy-policy"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-use"
                rel="noopener noreferrer"
                className="text-text-muted! hover:text-foreground! text-center underline!"
              >
                Terms of Use
              </Link>
            </div>
          </div>
        </footer>
      </section>

      <div className="bg-primary/20 absolute -right-0 bottom-0 -z-10 size-[400px] rounded-full blur-[160px]" />
    </div>
  )
}

export default HomePageClient
