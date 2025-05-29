"use client"

import React, { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader } from "lucide-react"

import { useAffiliateQuery } from "@shotgun/hooks/referrals"
import { useWaitingListQuery } from "~/hooks"

import Header from "~/components/Header"
import CopyButton from "~/components/ui/CopyButton"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

const LockAndKey = () => (
  <div className="my-auto grid size-full place-content-center justify-center lg:hidden">
    <Image
      src="/waitlist/lock&key.png"
      alt="Shotgun"
      className="size-20 -rotate-20"
      width={80}
      height={80}
    />
  </div>
)

const Lock = () => (
  <div className="absolute top-1/4 -left-[150px] hidden md:block">
    <Image src="/waitlist/lock.png" alt="Shotgun" width={100} height={100} />
  </div>
)

const Key = () => (
  <div className="absolute -right-[150px] bottom-1/4 hidden md:block">
    <Image src="/waitlist/key.png" alt="Shotgun" width={100} height={100} />
  </div>
)

const Waitlist = () => {
  const router = useRouter()
  const profile = useAccountStore((s) => s.profile)

  const { data, isLoading } = useAffiliateQuery(env.NEXT_PUBLIC_API_PATH)

  const { data: waitingListData, isLoading: isWaitingListLoading } = useWaitingListQuery()

  useEffect(() => {
    if (!isLoading && profile?.tags.includes("alpha")) {
      router.replace("/")
    }
  }, [profile, router, isLoading])

  const referralCode = `${window.location.origin}?referral_code=${data?.affiliate_code ?? ""}`

  if (isLoading || isWaitingListLoading)
    return (
      <div className="bg-background from-background to-foreground/[0.07] flex h-dvh w-dvw flex-col bg-gradient-to-t to-90% p-4 lg:p-12">
        <Loader />
      </div>
    )

  return (
    <div className="bg-background from-background to-foreground/[0.07] flex h-dvh w-dvw flex-col bg-gradient-to-t to-90% p-4 lg:p-12">
      <Header />

      <div className="grid h-full w-full place-items-center">
        <div className="relative flex h-full w-fit flex-col items-center justify-center">
          <Key />
          <Lock />

          <h1 className="font-funnel mt-16 mb-7 text-center text-[40px] leading-tight font-semibold md:mt-0 lg:mb-10 lg:text-[72px]">
            You're <span className="text-primary">#{waitingListData?.position}</span> on <br />
            the waiting list
          </h1>

          <div className="relative flex w-fit flex-col gap-5 rounded-md text-center">
            <p className="text-muted-foreground font-medium lg:text-xl">
              Copy your referral code, send it to your friends and move up in line.
            </p>

            <div className="border-primary flex items-center justify-between gap-2 rounded-md border px-5 py-2">
              <p className="text-muted-foreground text-xl font-medium">
                {referralCode.substring(0, 20) + "..."}
              </p>
              <CopyButton text={referralCode} disabled={isWaitingListLoading} />
            </div>

            <p className="text-muted-foreground lg:text-lg">
              Friends invited: {waitingListData?.referrals_count}
            </p>
          </div>

          <div className="border-border mt-10 grid w-full grid-cols-3 rounded-xl border p-5 md:mt-14 md:mb-20">
            <div className="flex flex-col gap-5">
              <p className="text-xs font-medium md:text-lg">Position</p>
              <p className="text-muted-foreground text-xs lg:text-base">#0 - #100</p>
              <p className="text-muted-foreground text-xs lg:text-base">#101 - #500</p>
              <p className="text-muted-foreground text-xs lg:text-base">#501 - #2500</p>
            </div>

            <div className="flex flex-col gap-5 text-center">
              <p className="text-xs font-medium md:text-lg">Early Access</p>
              <p className="text-muted-foreground text-xs lg:text-base">One Day</p>
              <p className="text-muted-foreground text-xs lg:text-base">Maybe</p>
              <p className="text-muted-foreground text-xs lg:text-base">Never</p>
            </div>

            <div className="flex flex-col gap-5 text-right">
              <p className="text-xs font-medium md:text-lg">Reward</p>
              <p className="text-muted-foreground text-xs lg:text-base">Airdrop ++</p>
              <p className="text-muted-foreground text-xs lg:text-base">Airdrop +</p>
              <p className="text-muted-foreground text-xs lg:text-base">Airdrop -</p>
            </div>
          </div>

          <LockAndKey />

          <div className="flex flex-col items-center gap-5">
            <p className="text-muted-foreground text-center text-base">
              Keep an eye on <span className="text-primary">@shotgundotfun</span> and <br />
              another on your inbox, we'll be in touch.
            </p>

            <div className="flex gap-5">
              <Link
                target="_blank"
                href={SOCIAL_LINKS.TWITTER}
                className="grid size-[54px] place-items-center rounded-[10px] bg-[#171717]"
              >
                <Image src="/X2.svg" alt="X" width={20} height={20} />
              </Link>
              <Link
                target="_blank"
                href={SOCIAL_LINKS.TELEGRAM}
                className="grid size-[54px] place-items-center rounded-[10px] bg-[#171717]"
              >
                <Image
                  src="/Telegram2.svg"
                  alt="Telegram"
                  width={20}
                  height={20}
                  className="stroke-muted-foreground"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Waitlist
