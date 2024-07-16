'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Wallet } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { ChevronDown, Copy, Bell as NotificationsIcon, Search } from 'react-feather'

import { useTraderSearchMutation } from '../hooks/queries'
import { useCurrencyFormat, useIsDesktop } from '../hooks'

import ConnectButton from './ConnectButton'
import { Button, Image, Input } from './ui'
import { Popover, PopoverContent, PopoverTrigger } from './ui/Popover'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/Sheet'

import { cn, copyClipboard } from '../utils'
import { HEADER_HEIGHT } from '../constants'
import { useSettingsStore } from '../stores'
import { formatAddress } from '../utils/format'

const navItems: NavigationRoute[] = [
  { text: 'Overview', route: '/overview' },
  { text: 'Trade', route: '/trade' },
  { text: 'Traders', route: '/traders' },
  { text: 'Orders', route: '/orders' },
  { text: 'Markets', route: '/markets' },
  { text: 'Referral', route: '/referral' },
  { text: 'Stats', route: '/stats' },
  { text: 'OI', route: '/open-interest' },
  { text: 'Funding Rate', route: '/funding-rate' },
  { text: 'Proposals', route: '/proposals' },
  { text: 'Telegram Bot', route: '/tg-bot' },
]

const NavItem = ({ nav }: { nav: NavigationRoute }) => {
  const pathname = usePathname()

  return (
    <div className="flex h-full items-center p-2">
      <Link
        passHref
        href={nav.route}
        className={cn(
          'cursor-pointer whitespace-nowrap px-3',
          pathname === nav.route
            ? 'font-semibold text-primary-light'
            : 'text-text-muted hover:text-text-secondary'
        )}
      >
        {nav.text}
      </Link>
    </div>
  )
}

interface NavigationRoute {
  text: string
  route: string
}

const Divider = () => <div className="h-full w-px bg-border-secondary" />

const Header = () => {
  const [inputValue, setInputValue] = useState('')

  const { formatCurrency } = useCurrencyFormat()

  const isDesktop = useIsDesktop()
  const { mutate } = useTraderSearchMutation()

  const [favorites] = useQueryState('favorites', parseAsBoolean)

  const wallet = useSettingsStore((s) => s.wallet)
  const { disconnect } = useSettingsStore((s) => s.actions)

  if (isDesktop) {
    return (
      <div
        style={{ height: HEADER_HEIGHT }}
        className="fixed top-0 z-20 mx-auto flex w-full items-center justify-between border-b border-border-background bg-background px-4 py-3"
      >
        <Link href="/overview" className="text-lg font-semibold text-primary">
          FARNELX
        </Link>

        <div className="custom-scrollbar flex h-full items-center divide-x divide-border-background overflow-auto px-4 py-2">
          {navItems.map((item, idx) => (
            <NavItem key={idx} nav={item} />
          ))}
        </div>

        <div className="flex items-center gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              mutate({ address: inputValue })
            }}
          >
            <Input
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              className="w-[230px] bg-[#1E2034]"
              placeholder="Search Address"
              onChange={(e) => setInputValue(e.target.value)}
            />
          </form>

          <div className="flex h-full items-center">
            <Link
              href={`/traders?favorites=${!favorites}`}
              className={cn(
                'cursor-pointer whitespace-nowrap px-3 text-text-muted',
                favorites ? 'text-primary' : ''
              )}
            >
              Favorites
            </Link>

            <Divider />

            <div className="px-2">
              <NotificationsIcon size={16} />
            </div>
          </div>

          {wallet ? (
            <Popover>
              <PopoverTrigger>
                <div className="flex items-center gap-3 hover:bg-hover">
                  <Image alt="" className="size-7 rounded-[10px] bg-purple-300" />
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
                  <Button variant="clear">Change Wallet</Button>
                  <Button variant="clear"> Profile</Button>
                  <Button variant="error" onClick={() => disconnect()}>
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

  return (
    <div
      style={{ height: HEADER_HEIGHT }}
      className="fixed top-0 z-20 mx-auto flex w-full items-center justify-between border-b border-border-background bg-background px-4 py-3"
    >
      <Sheet>
        <SheetTrigger className="text-lg font-semibold text-primary">FARNELX</SheetTrigger>
        <SheetContent side="left" className="!w-80">
          <SheetHeader>
            <SheetTitle className="text-lg font-semibold text-primary">FARNELX</SheetTitle>
          </SheetHeader>

          <div className="custom-scrollbar flex flex-col overflow-auto">
            {navItems.map((item, idx) => (
              <NavItem key={idx} nav={item} />
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-6">
        <div className="flex h-full items-center">
          <Link
            href={`/traders?favorites=${!favorites}`}
            className={cn(
              'cursor-pointer whitespace-nowrap px-3 text-text-muted',
              favorites ? 'text-primary' : ''
            )}
          >
            Favorites
          </Link>

          <Divider />

          <div className="px-2">
            <NotificationsIcon size={16} />
          </div>
        </div>

        {wallet ? (
          <Popover>
            <PopoverTrigger>
              <div className="flex items-center gap-3 hover:bg-hover">
                <Image alt="" className="size-7 rounded-[10px] bg-purple-300" />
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
                <Button variant="clear">Change Wallet</Button>
                <Button variant="clear">Profile</Button>
                <Button variant="error" onClick={() => disconnect()}>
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
