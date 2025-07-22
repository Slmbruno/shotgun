"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AlignHorizontalDistributeCenter,
  CircleDollarSign,
  Coins,
  Layers2,
  Link2,
  Menu,
  PieChart,
} from "lucide-react"
import { useTheme } from "next-themes"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"
import DepositDialog from "~/app/(account)/wallet-management/_components/DepositDialog"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import AccountMenu from "./AccountMenu"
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
  { text: "Docs", route: "/docs" },
  { text: "About", route: "/about" },
  { text: "Telegram", route: SOCIAL_LINKS.TELEGRAM },
  { text: "Twitter", route: SOCIAL_LINKS.TWITTER },
]

const ShotgunLogo = () => {
  const { theme } = useTheme()

  return (
    <div className="h-header relative flex items-center" style={{ width: 140 }}>
      <Image
        alt="shotgun.fun-logo"
        src={
          theme === "light"
            ? "/brand/logo/black.svg"
            : theme === "acl-blue"
              ? "/brand/logo/white.svg"
              : "/brand/logo/green.svg"
        }
        height={80}
        width={140}
        className="shrink-0"
      />
      <p className="text-muted-foreground absolute top-2 right-0 text-[8px]">BETA</p>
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
        "text-muted-foreground! hover:text-foreground! cursor-pointer px-2 py-2.5 whitespace-nowrap transition-colors lg:px-0 lg:py-1.5",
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

  const authToken = useAccountStore((s) => s.authToken)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const navItems: NavigationRoute[] = [
    { text: "Overview", route: "/overview" },
    { text: "Trade", route: "/trade" },
    { text: "Perps Traders", route: "/traders/perps" },
    { text: "Spot Traders", route: "/traders/spot" },
    { text: "Orders", route: "/orders" },
    { text: "Copy Trade", route: "/copy-trades" },
    { text: "Markets", route: "/markets" },
    { text: "Referrals", route: "/affiliates" },
    { text: "Swap", route: "/swap" },
    { text: "Liquidations", route: "/liquidations" },
    { text: "Token Discovery", route: "/token-discovery" },
    { text: "Hunt Gems", route: "/hunt-gems" },
    { text: "Trader Leaderboard", route: "/trader-leaderboard" },
    { text: "Stats", route: "/stats" },
    { text: "Strategies", route: "/strategies" },
    { text: "Open Interest", route: "/open-interest" },
    { text: "Funding Rates", route: "/funding-rates" },
    { text: "Proposals", route: "/proposals" },
    { text: "Telegram Bot", route: `https://t.me/PulsarTradeBot?auth__${authToken}` },
  ]

  const filteredNavItems = navItems.filter((e) =>
    env.NEXT_PUBLIC_DISABLED_PAGE
      ? !env.NEXT_PUBLIC_DISABLED_PAGE.split(",").includes(e.text)
      : true
  )

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-[var(--spacing-header)] w-full items-center px-6">
        <Link href="/traders?traderType=Spot">
          <ShotgunLogo />
        </Link>

        <nav className="mx-7 flex h-full items-center gap-4">
          <NavigationMenu viewport={false}>
            <NavigationMenuList className="">
              <NavigationMenuItem>
                <Link href="/trade/spot">
                  <NavigationMenuTrigger
                    className={cn({ "text-foreground!": startPath === "trade" })}
                  >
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
                    className={cn({ "text-foreground!": startPath === "traders" })}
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
                    "text-foreground!": startPath === "trenches",
                  })}
                >
                  <Link href="/trenches">Trenches</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-foreground!": startPath === "trending",
                  })}
                >
                  <Link href="/trending">Trending</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link href="/portfolio">
                  <NavigationMenuTrigger
                    className={cn({ "text-foreground!": startPath === "portfolio" })}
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
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-foreground!": startPath === "affiliates",
                  })}
                >
                  <Link href="/affiliates">Affiliates</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink
                  asChild
                  className={cn(navigationMenuTriggerStyle(), {
                    "text-foreground!": startPath === "swap",
                  })}
                >
                  <Link href="/swap">Swap</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <FeatureEnabled featureFlag="DEV_ENV">
                <NavigationMenuItem>
                  <NavigationMenuTrigger
                    className={cn({ "text-foreground!": startPath === "stats" })}
                  >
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
          {primaryWallet && <DepositDialog address={primaryWallet} />}

          <FeatureEnabled featureFlag="DEV_ENV">
            <NotificationsDialog />
          </FeatureEnabled>

          <WalletsDropdown />

          <SearchBar />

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
            {filteredNavItems.map((item, idx) => (
              <NavItem key={idx} nav={item} onClick={() => setIsOpen(false)} />
            ))}
          </div>

          <div className="custom-scrollbar mt-auto flex flex-col overflow-auto border-t p-2">
            {bottomNavItems.map((item, idx) => (
              <NavItem key={idx} nav={item} onClick={() => setIsOpen(false)} />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <div className="absolute-center text-base">
        <WalletsDropdown />
      </div>

      <div className="flex items-center gap-3">
        <SearchBar />

        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
