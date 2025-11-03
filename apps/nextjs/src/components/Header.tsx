"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AlignHorizontalDistributeCenter,
  CircleDollarSign,
  Coins,
  Gift,
  Layers2,
  Link2,
  Megaphone,
  Menu,
  PieChart,
} from "lucide-react"
import DiscordIcon from "public/socials/DiscordIcon"
import XIcon from "public/socials/XIcon"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"
import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"
import { Image } from "~/components/ui"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import AccountMenu, { SideMenuLink } from "./AccountMenu"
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
  icon?: ({ className }: { className?: string }) => React.JSX.Element
}

const bottomNavItems: NavigationRoute[] = [
  { text: "Twitter", route: SOCIAL_LINKS.TWITTER, icon: XIcon },
  { text: "Discord", route: SOCIAL_LINKS.DISCORD, icon: DiscordIcon },
  //   { text: "Telegram", route: SOCIAL_LINKS.TELEGRAM, icon: TelegramIcon }, // Hide for now
]

const ShotgunLogo = () => {
  // const { theme } = useTheme()

  return (
    <div className="mb-0 h-6 w-10 shrink-0 bg-[url('/sg_GreenLogoIcon.svg')] bg-contain bg-center bg-no-repeat 2xl:h-20 2xl:w-[140px] 2xl:bg-[url('/sg_GreenLogotype.svg')]" />
    //   {/* <Image
    //     alt="shotgun.fun-logo"
    //     priority
    //     src={
    //       theme === "light"
    //         ? "/brand/logo/black.svg"
    //         : theme === "acl-blue"
    //           ? "/brand/logo/white.svg"
    //           : "/brand/logo/green.svg"
    //     }
    //     height={80}
    //     className="shrink-0"
    //     width={140}
    //   />*/}
  )
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const pathname = usePathname()
  const isDesktop = useIsDesktop()

  const [, first, second] = pathname.split("/")
  const startPath = second ? `${first}/${second}` : first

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
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-primary!": startPath === "trenches",
                  })}
                >
                  <Link href="/trenches">Trenches</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              {/* <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-primary!": startPath === "trending",
                  })}
                >
                  <Link href="/trending">Trending</Link>
                </NavigationMenuLink>
              </NavigationMenuItem> */}

              <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-primary!": startPath === "top-movers",
                  })}
                >
                  <Link href="/top-movers">Top Movers</Link>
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
    <div className="bg-background fixed top-0 z-20 mx-auto flex h-[var(--spacing-mobile-header)] w-full items-center justify-between border-b px-3 lg:py-3">
      <div className="flex flex-row items-center gap-2">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger className="grid place-content-center p-1">
            <Menu className="size-4" />
          </SheetTrigger>

          <SheetContent
            side="left"
            className="flex h-full w-[216px]! flex-col gap-0"
            showCloseButton={false}
          >
            <SheetHeader className="h-16 justify-center px-6 py-4">
              <ShotgunLogo />
              <SheetTitle hidden={true} />
            </SheetHeader>

            <div className="custom-scrollbar flex flex-col gap-3 overflow-auto pt-3.5 pb-4 text-lg">
              <div className="pl-6">
                <p className="text-foreground-tertiary mb-1.5 pl-2 text-xs">Trade</p>
                <div className="ml-4 flex flex-col gap-2 border-l">
                  <SideMenuLink
                    href="/trade/spot"
                    pathSegment="trade/spot"
                    className="px-4 text-lg/7"
                    onClick={() => setIsOpen(false)}
                  >
                    Spot
                  </SideMenuLink>
                  <SideMenuLink
                    href="/trade/perps"
                    pathSegment="trade/perps"
                    className="px-4 text-lg/7"
                    onClick={() => setIsOpen(false)}
                  >
                    Perps
                  </SideMenuLink>
                </div>
              </div>
              <p className="text-foreground-tertiary px-8 text-xs">Top Traders</p>
              <div className="ml-10 flex flex-col gap-2 border-l">
                <SideMenuLink
                  href="/traders?traderType=Spot"
                  pathSegment="traders"
                  querySegment="traderType=Spot"
                  className="px-4 text-lg/7"
                  onClick={() => setIsOpen(false)}
                >
                  Spot
                </SideMenuLink>
                <SideMenuLink
                  href="/traders?traderType=Perps"
                  pathSegment="traders"
                  querySegment="traderType=Perps"
                  className="px-4 text-lg/7"
                  onClick={() => setIsOpen(false)}
                >
                  Perps
                </SideMenuLink>
              </div>
              <SideMenuLink
                href="/trenches"
                pathSegment="trenches"
                className="px-9"
                onClick={() => setIsOpen(false)}
              >
                Trenches
              </SideMenuLink>
              <SideMenuLink
                href="/top-movers"
                pathSegment="top-movers"
                className="px-9"
                onClick={() => setIsOpen(false)}
              >
                Top Movers
              </SideMenuLink>
              {/* <SideMenuLink
              href="/trending"
              text="Trending"
              pathSegment="trending"
              className="px-9"
            /> */}
              <SideMenuLink
                href="/portfolio"
                pathSegment="portfolio"
                className="px-9"
                onClick={() => setIsOpen(false)}
              >
                Portfolio
              </SideMenuLink>
              <SideMenuLink
                href="/rewards"
                pathSegment="rewards"
                className="px-9"
                onClick={() => setIsOpen(false)}
              >
                Rewards
              </SideMenuLink>
              <SideMenuLink
                href="/swap"
                pathSegment="swap"
                className="px-9"
                onClick={() => setIsOpen(false)}
              >
                Swap
              </SideMenuLink>
            </div>
            <FeatureEnabled featureFlag="DEV_ENV">
              <div className="custom-scrollbar flex flex-1 flex-col gap-3 overflow-auto border-t pt-5">
                <SideMenuLink
                  href="/docs"
                  pathSegment="docs"
                  className="px-9"
                  onClick={() => setIsOpen(false)}
                >
                  Docs
                </SideMenuLink>
                <SideMenuLink
                  href="/support"
                  pathSegment="support"
                  className="px-9"
                  onClick={() => setIsOpen(false)}
                >
                  Support
                </SideMenuLink>
                <SideMenuLink
                  href="/stats"
                  pathSegment="stats"
                  className="px-9"
                  onClick={() => setIsOpen(false)}
                >
                  Stats
                </SideMenuLink>
              </div>
            </FeatureEnabled>

            <div className="custom-scrollbar mt-auto flex h-16 justify-around overflow-auto border-t px-9 pt-5 pb-6">
              {bottomNavItems.map((item, idx) => (
                <a
                  key={idx}
                  onClick={() => setIsOpen(false)}
                  target="_blank"
                  rel="noopener,noreferer"
                  href={item.route}
                >
                  {item.icon ? (
                    <item.icon className="fill-foreground-secondary hover:fill-foreground size-5" />
                  ) : null}
                </a>
              ))}
            </div>
          </SheetContent>
        </Sheet>
        <Image alt="shotgun.fun-logo" src="/sg_GreenLogoIcon.svg" height={24} width={40} />
      </div>

      <div className="absolute-center text-base">
        <WalletsDropdown perps chevron={false} />
      </div>

      <div className="flex items-center gap-1">
        <SearchBar />

        <CountdownTimer />

        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
