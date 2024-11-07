"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, Copy, Menu, User, Wallet } from "lucide-react"
import { parseAsBoolean, useQueryState } from "nuqs"

import { useCurrencyFormatter, useIsDesktop } from "../hooks"

import { FEATURE_FlAGS } from "~/constants/featureFlags"
import NotificationsDialog from "../app/notifications-settings/NotificationsDialog"
import { useSettingsStore } from "../stores"
import { cn, copyClipboard } from "../utils"
import { formatAddress } from "../utils/format"
import ConnectButton from "./ConnectButton"
import SearchBar from "./SearchBar"
import SearchDialog from "./SearchDialog"
import { Button, Image } from "./ui"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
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
  { text: "Stats", route: "/stats" },
  { text: "OI", route: "/open-interest" },
  { text: "Funding Rate", route: "/funding-rate" },
  { text: "Proposals", route: "/proposals" },
  { text: "Telegram Bot", route: "/tg-bot" },
]

const NavItem = ({ nav, onClick }: { nav: NavigationRoute; onClick?: () => void }) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full items-center p-2">
      <Link
        passHref
        href={nav.route}
        onClick={onClick}
        className={cn(
          "cursor-pointer whitespace-nowrap px-3",
          pathname === nav.route
            ? "font-semibold text-primary-light"
            : "text-text-muted hover:text-text-secondary"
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

const Divider = () => <div className="h-full w-px bg-border-secondary" />

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  const pathname = usePathname()
  const { formatCurrency } = useCurrencyFormatter()

  const isDesktop = useIsDesktop()

  const [favorites] = useQueryState("favorites", parseAsBoolean)

  const wallet = useSettingsStore((s) => s.wallet)
  const { disconnect } = useSettingsStore((s) => s.actions)

  if (isDesktop) {
    return (
      <header className="fixed top-0 z-20 mx-auto flex h-header w-full items-center justify-between border-b border-border-background bg-background px-4 py-3">
        <Link href="/overview" className="text-lg font-semibold text-primary">
          FARNELX
        </Link>

        <nav className="custom-scrollbar flex h-full items-center divide-x divide-border-background overflow-auto px-4 py-2">
          {navItems
            .filter((e) => !FEATURE_FlAGS.DISABLED_FEATURE?.includes(e.text))
            .map((item, idx) => (
              <NavItem key={idx} nav={item} />
            ))}
        </nav>

        <div className="flex items-center gap-6">
          <SearchBar />

          <div className="flex h-full items-center">
            <Link
              href={`/traders?favorites=${!favorites}`}
              className={cn(
                "cursor-pointer whitespace-nowrap px-3 text-text-muted",
                favorites ? "text-primary" : ""
              )}
            >
              Favorites
            </Link>

            <Divider />

            <NotificationsDialog />
          </div>

          {wallet ? (
            <Popover>
              <PopoverTrigger>
                <div className="flex items-center gap-3 rounded-[10px] bg-[#1E2034] p-1">
                  <User size={28} />
                  <p>{formatCurrency(wallet.balance)}</p>

                  <div className="p-1">
                    <ChevronDown size={16} className="stroke-text-muted" />
                  </div>
                </div>
              </PopoverTrigger>
              <PopoverContent align="end">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Image alt="" className="size-7 rounded-[10px] bg-purple-300" />
                    <div>
                      <p className="text-text-secondary">EOA Wallet</p>
                      <p className="font-semibold">{formatAddress(wallet.address)}</p>
                    </div>
                  </div>

                  <button className="group p-1" onClick={() => copyClipboard(wallet.address)}>
                    <Copy size={16} className="stroke-text-secondary group-hover:stroke-white" />
                  </button>
                </div>

                <div className="mb-6 flex items-center gap-3">
                  <div className="p-1">
                    <Wallet size={16} className="stroke-text-secondary" />
                  </div>
                  <div>
                    <p className="text-text-secondary">Wallet Balance</p>
                    <p className="font-semibold">{formatCurrency(wallet.balance)}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button variant="outline">Change Wallet</Button>
                  <Button variant="outline"> Profile</Button>
                  <Button variant="destructive" onClick={() => disconnect()}>
                    Disconnect
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          ) : (
            <ConnectButton />
          )}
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

        {wallet ? (
          <Popover>
            <PopoverTrigger>
              <div className="rounded-[10px] bg-[#1E2034] p-2">
                <User size={12} />
              </div>
            </PopoverTrigger>
            <PopoverContent align="end">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image alt="" className="size-7 rounded-[10px] bg-purple-300" />
                  <div>
                    <p className="text-text-secondary">EOA Wallet</p>
                    <p className="font-semibold">{formatAddress(wallet.address)}</p>
                  </div>
                </div>

                <button className="group p-1" onClick={() => copyClipboard(wallet.address)}>
                  <Copy size={16} className="stroke-text-secondary group-hover:stroke-white" />
                </button>
              </div>

              <div className="mb-6 flex items-center gap-3">
                <div className="p-1">
                  <Wallet size={16} className="stroke-text-secondary" />
                </div>

                <div>
                  <p className="text-text-secondary">Wallet Balance</p>
                  <p className="font-semibold">{formatCurrency(wallet.balance)}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button variant="outline">Change Wallet</Button>
                <Button variant="outline">Profile</Button>
                <Button variant="destructive" onClick={() => disconnect()}>
                  Disconnect
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        ) : (
          <ConnectButton />
        )}
      </div>
    </div>
  )
}

export default Header
