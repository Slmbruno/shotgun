"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Activity,
  AlignHorizontalDistributeCenter,
  CircleDollarSign,
  Coins,
  Flag,
  Gift,
  Layers2,
  Link2,
  Megaphone,
  Menu,
  PieChart,
} from "lucide-react"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"
import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import AccountMenu from "./AccountMenu"
import CountdownTimer from "./CountdownTimer"
import { FeatureEnabled } from "./FeatureEnabled"
import SearchBar from "./SearchBar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "./ui/NavigationMenu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/Sheet"
import WalletsDropdown from "./WalletsDropdown"

type NavigationRoute = {
  text: string
  route: string
}

const bottomNavItems: NavigationRoute[] = [
  { text: "Telegram", route: SOCIAL_LINKS.TELEGRAM },
  { text: "Twitter", route: SOCIAL_LINKS.TWITTER },
]

const ShotgunLogo = () => {
  // const { theme } = useTheme()

  return (
    <div className="relative">
      <div className="size-6 shrink-0 bg-[url('/sg_LogoIcon.svg')] bg-contain bg-center bg-no-repeat 2xl:h-20 2xl:w-[140px] 2xl:bg-[url('/sg_Logotype.svg')]" />
      {/* <Image
        alt="shotgun.fun-logo"
        priority
        src={
          theme === "light"
            ? "/brand/logo/black.svg"
            : theme === "acl-blue"
              ? "/brand/logo/white.svg"
              : "/brand/logo/green.svg"
        }
        height={80}
        className="shrink-0"
        width={140} 
      />*/}
      <p className="text-foreground-tertiary absolute -top-1 right-0 text-[8px] lg:hidden 2xl:block">
        BETA
      </p>
    </div>
  )
}

const NavItem = ({ nav, onClick }: { nav: NavigationRoute; onClick?: () => void }) => {
  const pathname = usePathname()

  return (
    <Link
      passHref
      href={nav.route}
      onClick={onClick}
      className={cn(
        "text-foreground-tertiary! hover:text-foreground! cursor-pointer px-2 py-2.5 whitespace-nowrap transition-colors lg:px-0 lg:py-1.5",
        { "text-foreground": pathname.includes(nav.route) }
      )}
    >
      {nav.text}
    </Link>
  )
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  const isDesktop = useIsDesktop()
  const pathname = usePathname()

  const startPath = pathname.split("/")[1]

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-[var(--spacing-header)] w-full items-center px-6">
        <Link href="/traders?traderType=Spot">
          <ShotgunLogo />
        </Link>

        <nav className="mx-5 flex h-full items-center gap-4 xl:mx-7">
          <NavigationMenu viewport={false}>
            <NavigationMenuList className="">
              <NavigationMenuItem>
                <Link href="/trade/spot">
                  <NavigationMenuTrigger className={cn({ "text-primary!": startPath === "trade" })}>
                    Trade
                  </NavigationMenuTrigger>
                </Link>
                <NavigationMenuContent>
                  <ul className="grid w-[190px] gap-4">
                    <li>
                      <NavigationMenuLink asChild>
                        <Link href="/trade/spot">
                          Spot
                          <Coins size={16} />
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild>
                        <Link href="/trade/perps">
                          Perps
                          <AlignHorizontalDistributeCenter size={16} />
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/traders">
                  <NavigationMenuTrigger
                    className={cn({ "text-primary!": startPath === "traders" })}
                  >
                    Top Traders
                  </NavigationMenuTrigger>
                </Link>
                <NavigationMenuContent>
                  <ul className="grid w-[190px] gap-4">
                    <li>
                      <NavigationMenuLink asChild>
                        <Link href="/traders?traderType=Spot">
                          Spot <Coins size={16} />
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild>
                        <Link href="/traders?traderType=Perps" className="group! relative">
                          Perps
                          <AlignHorizontalDistributeCenter size={16} />
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/trenches">
                  <NavigationMenuTrigger
                    className={cn(navigationMenuTriggerStyle(), {
                      "text-primary!": startPath === "trenches",
                    })}
                  >
                    Trenches
                  </NavigationMenuTrigger>
                </Link>
                <FeatureEnabled featureFlag="QA_TESTING">
                  <NavigationMenuContent>
                    <ul className="grid w-[190px] gap-4">
                      <li>
                        <NavigationMenuLink asChild>
                          <Link href="/trenches">
                            Trenches <Activity size={16} />
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link href="/trenches?view=Top+Movers">
                            Top Movers <Flag size={16} />
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </FeatureEnabled>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-primary!": startPath === "trending",
                  })}
                >
                  <Link href="/trending">Trending</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/portfolio">
                  <NavigationMenuTrigger
                    className={cn({ "text-primary!": startPath === "portfolio" })}
                  >
                    Portfolio
                  </NavigationMenuTrigger>
                </Link>
                <NavigationMenuContent>
                  <ul className="grid w-[190px] gap-4">
                    <li>
                      <NavigationMenuLink asChild>
                        <Link href="/portfolio?traderType=Spot">
                          Spot
                          <Coins size={16} />
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild>
                        <Link href="/portfolio?traderType=Perps">
                          Perps
                          <AlignHorizontalDistributeCenter size={16} />
                        </Link>
                      </NavigationMenuLink>
                      <FeatureEnabled featureFlag="DEV_ENV">
                        <NavigationMenuLink asChild>
                          <Link href="/portfolio?traderType=CopyTrading">
                            Copy Trades
                            <Link2 size={16} />
                          </Link>
                        </NavigationMenuLink>
                      </FeatureEnabled>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/rewards">
                  <NavigationMenuTrigger
                    className={cn({ "text-primary!": startPath === "rewards" })}
                  >
                    Rewards
                  </NavigationMenuTrigger>
                </Link>
                <NavigationMenuContent>
                  <ul className="grid w-[190px] gap-4">
                    <li>
                      <NavigationMenuLink asChild>
                        <Link href="/rewards?tab=cashback">
                          Cashback
                          <Gift size={16} />
                        </Link>
                      </NavigationMenuLink>
                      <NavigationMenuLink asChild>
                        <Link href="/rewards?tab=referrals">
                          Referrals
                          <Megaphone size={16} />
                        </Link>
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-primary!": startPath === "swap",
                  })}
                >
                  <Link href="/swap">Swap</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <FeatureEnabled featureFlag="DEV_ENV">
                <NavigationMenuItem>
                  <NavigationMenuTrigger className={cn({ "text-primary!": startPath === "stats" })}>
                    Stats
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[190px] gap-4">
                      <li>
                        <NavigationMenuLink asChild>
                          <Link href="/open-interest">
                            Open Interest
                            <Layers2 size={16} />
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link href="/funding-rates">
                            Funding Rates
                            <CircleDollarSign size={16} />
                          </Link>
                        </NavigationMenuLink>
                        <NavigationMenuLink asChild>
                          <Link href="/shotgun-stats">
                            Shotgun Stats
                            <PieChart size={16} />
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </FeatureEnabled>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <CountdownTimer />

          <SearchBar />

          {primaryWallet && <DepositDialog address={primaryWallet} />}

          <FeatureEnabled featureFlag="DEV_ENV">
            <NotificationsDialog />
          </FeatureEnabled>

          <WalletsDropdown perps />

          <AccountMenu />
        </div>
      </header>
    )
  }

  return (
    <div className="bg-background fixed top-0 z-20 mx-auto flex h-[var(--spacing-mobile-header)] w-full items-center justify-between border-b px-4 py-3">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="grid place-content-center p-1">
          <Menu className="size-4" />
        </SheetTrigger>

        <SheetContent side="left" className="flex h-full w-80! flex-col">
          <SheetHeader>
            <SheetTitle>
              <ShotgunLogo />
            </SheetTitle>
          </SheetHeader>

          <div className="custom-scrollbar flex flex-1 flex-col overflow-auto p-2">
            <Link
              href="/trade/spot"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "trade" })}
            >
              Trade
            </Link>
            <Link
              href="/traders"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "traders" })}
            >
              Top Traders
            </Link>
            <Link
              href="/trenches"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "trenches" })}
            >
              Trenches
            </Link>
            <Link
              href="/trending"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "trending" })}
            >
              Trending
            </Link>
            <Link
              href="/portfolio"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "portfolio" })}
            >
              Portfolio
            </Link>
            <Link
              href="/rewards"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "rewards" })}
            >
              Rewards
            </Link>
            <Link
              href="/swap"
              onClick={() => setIsOpen(false)}
              className={cn("px-3 py-2", { "text-primary!": startPath === "swap" })}
            >
              Swap
            </Link>
          </div>

          <div className="custom-scrollbar mt-auto flex flex-col overflow-auto border-t p-2">
            {bottomNavItems.map((item, idx) => (
              <NavItem key={idx} nav={item} onClick={() => setIsOpen(false)} />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <div className="absolute-center text-base">
        <WalletsDropdown perps />
      </div>

      <div className="flex items-center gap-3">
        <SearchBar />

        <CountdownTimer />

        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
