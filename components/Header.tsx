'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckCircle, ChevronDown, Bell as NotificationsIcon, Search } from 'react-feather'

import { useTraderSearchMutation } from '../hooks/queries'

import { Input } from './ui'
import ConnectButton from './ConnectButton'

import { cn } from '../utils'
import { HEADER_HEIGHT } from '../constants'
import { useSettingsStore } from '../stores'
import { formatAddress } from '../utils/format'

interface NavigationRoute {
  text: string
  route: string
}

const nav: NavigationRoute[] = [
  {
    text: 'Overview',
    route: '/overview',
  },
  {
    text: 'Trade',
    route: '/trade',
  },
  {
    text: 'Traders',
    route: '/traders',
  },

  {
    text: 'Orders',
    route: '/orders',
  },
  {
    text: 'Market',
    route: '/markets',
  },
  {
    text: 'Referral',
    route: '/referral',
  },
  {
    text: 'Stats',
    route: '/stats',
  },
  {
    text: 'OI',
    route: '/open-interest',
  },
  {
    text: 'Funding Rate',
    route: '/funding-rate',
  },
  {
    text: 'Proposals',
    route: '/proposals',
  },
  {
    text: 'Telegram Bot',
    route: '/tg-bot',
  },
]

const Divider = () => <div className="h-full w-px bg-border-secondary" />

const Header = () => {
  const [inputValue, setInputValue] = useState('')

  const { mutate } = useTraderSearchMutation()

  const pathname = usePathname()

  const wallet = useSettingsStore((s) => s.wallet)

  return (
    <div
      style={{ height: HEADER_HEIGHT }}
      className="fixed top-0 z-20 mx-auto flex w-full items-center justify-between border-b border-border-background bg-background px-4 py-3"
    >
      <Link href="/" className="text-lg font-semibold text-primary">
        FARNELX
      </Link>

      <div className="custom-scrollbar flex h-full items-center gap-4 overflow-auto p-2">
        {nav.map((item, idx) => (
          <div key={idx} className="flex h-full items-center gap-4 p-2">
            {idx > 0 && <Divider />}

            <Link
              passHref
              href={item.route}
              className={cn(
                'cursor-pointer whitespace-nowrap px-3',
                pathname === item.route
                  ? 'font-semibold text-primary-light'
                  : 'text-text-muted hover:text-text-secondary'
              )}
            >
              {item.text}
            </Link>
          </div>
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
          <button className="cursor-pointer whitespace-nowrap px-3 text-text-muted">
            Favorites
          </button>

          <Divider />

          <div className="px-2">
            <NotificationsIcon size={16} />
          </div>
        </div>

        {wallet ? (
          <div className="flex items-center gap-3">
            <div className="size-[28px] rounded-full bg-background-surface" />
            <p>{formatAddress(wallet.address)}</p>
            <CheckCircle className="fill-primary stroke-transparent" size={12} />

            <button className="p-1">
              <ChevronDown size={16} className="stroke-text-muted" />
            </button>
          </div>
        ) : (
          <ConnectButton />
        )}
      </div>
    </div>
  )
}

export default Header
