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
  const { isAuthenticated, logout } = useAuth()

  return (
    <header className="flex w-full items-center justify-between gap-[24px]">
      <Link href="/">
        <div className="relative flex h-8 items-center" style={{ width: 204 }}>
          <Image
            src="/Shotgun.Fun_Logo.svg"
            alt="logo"
            width={204}
            height={32}
            className="w-[128px] shrink-0 lg:w-[204px]"
          />
          <p className="text-muted-foreground absolute -top-1 right-0 shrink-0 text-[8px]">BETA</p>
        </div>
      </Link>

      <div className="flex items-center gap-5">
        <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
          <Link target="_blank" href={SOCIAL_LINKS.DISCORD}>
            <Image
              src="/Discord.png"
              className="fill-primary"
              alt="discord-logo"
              width={20}
              height={20}
            />
          </Link>
        </Button>

        <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
          <Link target="_blank" href={SOCIAL_LINKS.TWITTER}>
            <Image src="/X.svg" className="fill-primary" alt="x-logo" width={20} height={20} />
          </Link>
        </Button>

        <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
          <Link target="_blank" href={SOCIAL_LINKS.TELEGRAM}>
            <Image src="/Telegram.svg" alt="telegram-logo" width={20} height={20} />
          </Link>
        </Button>

        {isAuthenticated ? (
          <>
            <Button variant="outline" className="w-fit" onClick={logout}>
              LOG OUT
            </Button>

            <WaitlistButton header={true} />
          </>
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
                <Button variant="white" className="w-fit">
                  GET STARTED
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
