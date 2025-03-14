"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"

import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import AccountMenu from "./AccountMenu"
import { FeatureEnabled } from "./FeatureEnabled"
import SearchBar from "./SearchBar"
import SearchDialog from "./SearchDialog"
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
  { text: "Referral", route: "/referral" },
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
    <div className="flex h-full items-center px-[10px] py-1.5">
      <Link
        passHref
        href={nav.route}
        onClick={onClick}
        className={cn(
          "cursor-pointer whitespace-nowrap transition-colors",
          pathname.includes(nav.route)
            ? "font-semibold"
            : "text-[#ABAEB9] hover:text-text-secondary"
        )}
      >
        {nav.text}
      </Link>
    </div>
  )
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  const isDesktop = useIsDesktop()

  const filteredNavItems = navItems.filter((e) =>
    env.NEXT_PUBLIC_DISABLED_PAGE
      ? !env.NEXT_PUBLIC_DISABLED_PAGE.split(",").includes(e.text)
      : true
  )

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-header w-full items-center px-6">
        <Link href="/perps" className="text-lg font-semibold">
          <Image src="/Logo-Shotgun.png" width={140} height={80} alt="" />
        </Link>

        <nav className="custom-scrollbar scrollbar-hide mx-8 flex h-full items-center gap-2 overflow-auto">
          {filteredNavItems.map((item, idx) => (
            <NavItem key={idx} nav={item} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <SearchBar />

          <div className="h-5 w-px bg-border-secondary" />

          <WalletsDropdown />

          <FeatureEnabled featureFlag="DEV_ENV">
            <NotificationsDialog />
          </FeatureEnabled>
          <AccountMenu />
        </div>
      </header>
    )
  }

  return (
    <div className="fixed top-0 z-20 mx-auto flex h-mobile-header w-full items-center justify-between border-b border-border-background px-4 py-3">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="grid place-content-center p-1">
          <Menu className="size-4" />
        </SheetTrigger>

        <SheetContent side="left" className="!w-80">
          <SheetHeader>
            <SheetTitle className="text-lg font-semibold text-primary">Shotgun</SheetTitle>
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
        <SearchDialog />
        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
