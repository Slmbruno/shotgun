"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"

import { useAuth } from "~/context/AuthContext"
import AuthDialog from "./AuthDialog"
import { WaitlistButton } from "./Hero"
import Button from "./ui/Button"
import { DialogTrigger } from "./ui/Dialog"

const Header = ({ referralCode }: { referralCode?: string }) => {
  const { isAuthenticated } = useAuth()

  return (
    <header className="flex w-full items-center justify-between gap-[24px]">
      <Link href="/">
        <Image
          src="/Shotgun.Fun_Logo.svg"
          alt="logo"
          width={204}
          height={32}
          className="w-[128px] lg:w-[204px]"
        />
      </Link>

      <div className="flex items-center gap-5">
        <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
          <Link target="_blank" href={SOCIAL_LINKS.TWITTER}>
            <Image src="/X.svg" className="fill-primary" alt="logo" width={20} height={20} />
          </Link>
        </Button>

        <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
          <Link target="_blank" href={SOCIAL_LINKS.TELEGRAM}>
            <Image src="/Telegram.svg" alt="Telegram" width={20} height={20} />
          </Link>
        </Button>

        {isAuthenticated ? (
          <WaitlistButton header={true} />
        ) : (
          <>
            <AuthDialog referralCode={referralCode}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-fit">
                  LOG IN
                </Button>
              </DialogTrigger>
            </AuthDialog>

            <AuthDialog referralCode={referralCode} type="register">
              <DialogTrigger asChild>
                <Button variant="secondary" className="w-fit">
                  SIGN UP
                </Button>
              </DialogTrigger>
            </AuthDialog>
          </>
        )}
      </div>
    </header>
  )
}

export default Header
