"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu } from "lucide-react"

import { useCurrencyFormatter, useIsDesktop } from "../hooks"

import NotificationsDialog from "~/app/(account)/notifications/_components/NotificationsDialog"

import { FEATURE_FlAGS } from "~/lib/featureFlags"
import { useAccountStore } from "~/stores"
import { cn } from "../utils"
import AccountMenu from "./AccountMenu"
import SearchBar from "./SearchBar"
import SearchDialog from "./SearchDialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/Sheet"

export const navItems: NavigationRoute[] = [
  { text: "Overview", route: "/overview" },
  { text: "Trade", route: "/trade" },
  { text: "Futures Traders", route: "/traders" },
  { text: "Spot Traders", route: "/spot-traders" },
  { text: "Orders", route: "/orders" },
  { text: "Markets", route: "/markets" },
  { text: "Referral", route: "/referral" },
  { text: "Liquidations", route: "/liquidations" },
  { text: "Token Discovery", route: "/token-discovery" },
  { text: "Hunt Gems", route: "/hunt-gems" },
  { text: "Trader Leaderboard", route: "/trader-leaderboard" },
  { text: "Stats", route: "/stats" },
  { text: "Strategies", route: "/strategies" },
  { text: "OI", route: "/open-interest" },
  { text: "Funding Rate", route: "/funding-rate" },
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
          pathname === nav.route ? "font-semibold" : "text-[#ABAEB9] hover:text-text-secondary"
        )}
      >
        {nav.text}
      </Link>
    </div>
  )
}

export interface NavigationRoute {
  text: string
  route: string
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  const wallet = useAccountStore((s) => s.wallet)

  const router = useRouter()
  const pathname = usePathname()
  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-header w-full items-center px-6">
        <Link href="/overview" className="text-lg font-semibold">
          FARNELX
        </Link>

        <nav className="custom-scrollbar scrollbar-hide mx-8 flex h-full items-center gap-2 overflow-auto">
          {navItems
            .filter((e) => !FEATURE_FlAGS.DISABLED_PAGE?.split(",").includes(e.text))
            .map((item, idx) => (
              <NavItem key={idx} nav={item} />
            ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <SearchBar />

          <div className="h-5 w-px bg-border-secondary" />

          {wallet && (
            <button
              onClick={() => router.push("/profile")}
              className="flex cursor-pointer gap-4 rounded-md bg-white/5 px-2 py-1.5"
            >
              <p>Wallet</p>
              <p>{formatCurrency(wallet.balance, { abbreviate: true })}</p>
            </button>
          )}

          <NotificationsDialog />

          <AccountMenu />
        </div>
      </header>
    )
  }

  return (
    <div className="fixed top-0 z-20 mx-auto flex h-mobile-header w-full items-center justify-between border-b border-border-background bg-background px-4 py-3">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger className="text-lg font-semibold text-primary">
          <Menu />
        </SheetTrigger>
        <SheetContent side="left" className="!w-80">
          <SheetHeader>
            <SheetTitle className="text-lg font-semibold text-primary">FARNELX</SheetTitle>
          </SheetHeader>

          <div className="custom-scrollbar flex flex-col overflow-auto">
            {navItems.map((item, idx) => (
              <NavItem key={idx} nav={item} onClick={() => setIsOpen(false)} />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <p className="absolute left-1/2 -translate-x-1/2 text-base">
        {pathname.split("/")[1].toUpperCase()}
      </p>

      <div className="flex items-center gap-3">
        <SearchDialog />

        <AccountMenu />
      </div>
    </div>
  )
}

export default Header
