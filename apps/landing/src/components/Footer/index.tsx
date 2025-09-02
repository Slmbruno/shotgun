import Link from "next/link"
import DiscordIcon from "public/socials/DiscordIcon"
import TelegramIcon from "public/socials/TelegramIcon"
import XIcon from "public/socials/XIcon"

import AuthDialog from "~/components/AuthDialog"
import { DialogTrigger } from "~/components/ui/Dialog"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"

import { WaitlistButton } from "../Hero"
import Button, { buttonVariants } from "../ui/Button"

interface FooterProps {
  referralCode?: string
  isAuthenticated: boolean
  isLoading: boolean
}

export default function Footer({ referralCode, isAuthenticated, isLoading }: FooterProps) {
  return (
    <footer className="mx-auto mt-12 flex w-full max-w-6xl flex-col items-center gap-10 px-3 md:h-56 md:flex-row md:justify-between lg:mt-0 lg:px-0">
      {/* Mobile Layout */}
      <div className="flex w-full flex-col items-center gap-6 pb-8 md:hidden">
        {" "}
        <h2 className="font-funnel mt-8 text-center text-2xl font-bold">
          Call shotgun and
          <br />
          start trading.
        </h2>
        <div className="flex items-center gap-5">
          <Link
            target="_blank"
            href={SOCIAL_LINKS.DISCORD}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <DiscordIcon className="fill-secondary-foreground size-5" />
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
            href={SOCIAL_LINKS.TELEGRAM}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <TelegramIcon className="fill-secondary-foreground size-5" />
          </Link>
        </div>
        {isLoading ? (
          <div className="h-10 w-fit animate-pulse rounded bg-gray-300" />
        ) : isAuthenticated ? (
          <WaitlistButton />
        ) : (
          <AuthDialog referralCode={referralCode}>
            <DialogTrigger asChild>
              <Button variant="white" className="w-fit px-[30px] text-sm font-bold">
                Join Now
              </Button>
            </DialogTrigger>
          </AuthDialog>
        )}{" "}
        <div className="mt-6 flex justify-center gap-4">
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
        <p className="text-center text-[12px]" style={{ color: "#838790" }}>
          ©2025 Shotgun.Fun. All rights reserved.
        </p>
      </div>

      {/* Desktop Layout - Keep existing layout */}
      <div className="hidden md:flex md:flex-col md:items-start md:gap-10">
        <h2 className="font-funnel w-[228px] text-center text-2xl font-bold md:max-w-max md:text-left">
          Call shotgun and start trading.
        </h2>

        <p>©2025 Shotgun.Fun. All rights reserved.</p>
      </div>

      <div className="hidden md:flex md:flex-col md:items-end md:gap-10">
        <div className="flex items-center gap-5">
          <Link
            target="_blank"
            href={SOCIAL_LINKS.DISCORD}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <DiscordIcon className="fill-secondary-foreground size-5" />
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
            href={SOCIAL_LINKS.TELEGRAM}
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
                <Button
                  variant="white"
                  className="mx-auto w-fit px-[30px] text-sm font-bold md:mx-0"
                >
                  Join Now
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
  )
}
