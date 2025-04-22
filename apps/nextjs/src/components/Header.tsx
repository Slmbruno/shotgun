"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { useTheme } from "next-themes"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"

import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import AccountMenu from "./AccountMenu"
import { FeatureEnabled } from "./FeatureEnabled"
import SearchBar from "./SearchBar"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/Sheet"
import WalletsDropdown from "./WalletsDropdown"

type NavigationRoute = {
  text: string
  route: string
}

const navItems: NavigationRoute[] = [
  { text: "Overview", route: "/overview" },
  { text: "Trade", route: "/trade" },
  { text: "Perps Traders", route: "/perps" },
  { text: "Spot Traders", route: "/spot" },
  { text: "Orders", route: "/orders" },
  { text: "Copy Trade", route: "/copy-trade" },
  { text: "Markets", route: "/markets" },
  { text: "Referrals", route: "/referrals" },
  { text: "Swap", route: "/swap" },
  { text: "Liquidations", route: "/liquidations" },
  { text: "Token Discovery", route: "/token-discovery" },
  { text: "Hunt Gems", route: "/hunt-gems" },
  { text: "Trader Leaderboard", route: "/trader-leaderboard" },
  { text: "Stats", route: "/stats" },
  { text: "Strategies", route: "/strategies" },
  { text: "Open Interest", route: "/open-interest" },
  { text: "Funding Rates", route: "/funding-rate" },
  { text: "Proposals", route: "/proposals" },
  { text: "Telegram Bot", route: "/tg-bot" },
]

const NavItem = ({ nav, onClick }: { nav: NavigationRoute; onClick?: () => void }) => {
  const pathname = usePathname()

  return (
    <Link
      passHref
      href={nav.route}
      onClick={onClick}
      className={cn(
        "text-muted-foreground! hover:text-foreground! cursor-pointer py-1.5 whitespace-nowrap transition-colors",
        { "text-foreground": pathname.includes(nav.route) }
      )}
    >
      {nav.text}
    </Link>
  )
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  const { theme } = useTheme()

  const isDesktop = useIsDesktop()

  const filteredNavItems = navItems.filter((e) =>
    env.NEXT_PUBLIC_DISABLED_PAGE
      ? !env.NEXT_PUBLIC_DISABLED_PAGE.split(",").includes(e.text)
      : true
  )

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-[var(--spacing-header)] w-full items-center px-6">
        <a
          href="https://shotgun.fun"
          target="_blank"
          rel="noopener noreferrer"
          className="text-lg font-semibold"
        >
          <Image
            alt="shotgun.fun-logo"
            src={
              theme === "light"
                ? "/brand/Shotgun.Fun_Logotype_Black.svg"
                : theme === "acl-blue"
                  ? "/brand/Shotgun.Fun_Logotype_White.svg"
                  : "/brand/Shotgun.Fun_Logotype_Green.svg"
            }
            height={80}
            width={140}
          />
        </a>

        <nav className="custom-scrollbar scrollbar-hide mx-7 flex h-full items-center gap-4 overflow-auto">
          {filteredNavItems.map((item, idx) => (
            <NavItem key={idx} nav={item} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <WalletsDropdown />
          <SearchBar />
          <FeatureEnabled featureFlag="DEV_ENV">
            <NotificationsDialog />
          </FeatureEnabled>
          <AccountMenu />
        </div>
      </header>
    )
  }

  return (
    <div className="border-border-background fixed top-0 z-20 mx-auto flex h-[var(--spacing-mobile-header)] w-full items-center justify-between border-b px-4 py-3">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="grid place-content-center p-1">
          <Menu className="size-4" />
        </SheetTrigger>

        <SheetContent side="left" className="w-80!">
          <SheetHeader>
            <SheetTitle className="text-primary text-lg font-semibold">Shotgun</SheetTitle>
          </SheetHeader>

          <div className="custom-scrollbar flex flex-col overflow-auto">
            {filteredNavItems.map((item, idx) => (
              <NavItem key={idx} nav={item} onClick={() => setIsOpen(false)} />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <div className="absolute-center text-base">
        <WalletsDropdown />
      </div>

      <div className="flex items-center gap-3">
        {/* <SearchDialog /> */}
        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
