'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckCircle, ChevronDown, Bell as NotificationsIcon } from 'react-feather'

import { cn } from '../utils'
import { HEADER_HEIGHT } from '../constants'

interface NavigationRoute {
  text: string
  route: string
}

const nav: NavigationRoute[] = [
  {
    text: 'Overview',
    route: '/',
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
    route: '/market',
  },
  {
    text: 'Referral',
    route: '/referral',
  },
  {
    text: 'Leaderboard',
    route: '/leaderboard',
  },
  {
    text: 'Stats',
    route: '/stats',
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
  const pathname = usePathname()

  return (
    <div
      style={{ height: HEADER_HEIGHT }}
      className="mx-auto flex w-full items-center justify-between border-b border-border-background bg-background px-4 py-3"
    >
      <Link href="/" className="text-lg font-semibold text-primary">
        BRANDX
      </Link>

      <div className="flex h-full items-center gap-4 p-2">
        {nav.map((item, idx) => (
          <div key={idx} className="flex h-full items-center gap-4 p-2">
            {idx > 0 && <Divider />}

            <Link
              passHref
              href={item.route}
              className={cn(
                'cursor-pointer whitespace-nowrap px-3',
                pathname === item.route ? 'font-semibold text-primary' : 'text-text-muted'
              )}
            >
              {item.text}
            </Link>
          </div>
        ))}
      </div>

      <div className="flex h-full items-center">
        <button className="cursor-pointer whitespace-nowrap px-3 text-text-muted">Favorites</button>

        <Divider />

        <div className="px-2">
          <NotificationsIcon size={16} />
        </div>

        <div className="flex items-center gap-3">
          <div className="ml-5 size-[28px] rounded-full bg-background-surface" />
          <p>0xsdf..wq34</p>
          <CheckCircle className="fill-primary stroke-transparent" size={12} />
          <ChevronDown />
        </div>
      </div>
    </div>
  )
}

export default Header
