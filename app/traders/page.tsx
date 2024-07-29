'use client'

import { useMemo, useState } from 'react'
import Head from 'next/head'
import { motion } from 'framer-motion'
import { Crosshair, LucideProps, Radio, User } from 'lucide-react'
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useIsDesktop } from '../../hooks'
import { useTraderInsightsQuery } from '../../hooks/queries'
import useFavoritesTraderInsightsQuery from '../../hooks/queries/useFavoritesTraderInsightsQuery'

import Filters from './Filters'
import Favorites from './Favorites'
import ActivityFeed from './ActivityFeed'
import TradersTable from './TradersTable'
import TraderInsights from './TraderInsights'
import Dropdown from '../../components/Dropdown'
import ConnectButton from '../../components/ConnectButton'

import { Tier } from '../../types'
import { MarketKeys } from '../../constants/markets'
import useSettingsStore from '../../stores/useSettingsStore'
import useGetFavoritesList from './Favorites/useGetFavoritesList'

import { cn } from '../../utils'
type NavigationRoute = {
  text: string
  Icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
  >
}

const navItems: NavigationRoute[] = [
  { text: 'Traders', Icon: User },
  { text: 'Insights', Icon: Crosshair },
  { text: 'Feed', Icon: Radio },
]

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])
  const [selected, setSelected] = useState('Traders')

  const [{ tier, favorites }] = useQueryStates({
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
  })

  const isDesktop = useIsDesktop()

  const wallet = useSettingsStore((s) => s.wallet)
  const filters = useSettingsStore((s) => s.filters)

  const { data: favoritesList } = useGetFavoritesList()
  const traderInsightsQuery = useTraderInsightsQuery(
    tier,
    selectedProtocols,
    Object.values(filters).filter((filter) => filter.isActive)
  )

  const listId = useMemo(() => {
    if (!favoritesList || favoritesList.length === 0) {
      return null
    }

    return favoritesList[0].id
  }, [favoritesList])

  const favoritesTraderInsightsQuery = useFavoritesTraderInsightsQuery(
    tier,
    selectedProtocols,
    Object.values(filters).filter((filter) => filter.isActive),
    listId
  )

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col">
        <Head>
          <title>Traders</title>
        </Head>

        <div className="flex h-full">
          <div className="flex h-full min-w-0 flex-1">
            <TradersTable protocols={selectedProtocols} />
          </div>

          <div className="flex h-full w-[455px] flex-col border-l border-border-background">
            {favorites ? (
              <Dropdown name="Favorites List">
                {wallet ? (
                  <Favorites />
                ) : (
                  <div className="grid h-full place-content-center border-t border-border-background">
                    <ConnectButton />
                  </div>
                )}
              </Dropdown>
            ) : (
              <Dropdown name="Filters">
                <Filters
                  filters={filters}
                  selectedProtocols={[selectedProtocols, setSelectedProtocols]}
                />
              </Dropdown>
            )}

            <Dropdown name="Trader Insights" sub="24h">
              <TraderInsights
                tableData={favorites ? favoritesTraderInsightsQuery.data : traderInsightsQuery.data}
                isLoading={
                  favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
                }
              />
            </Dropdown>

            <Dropdown name="Activity Feed">
              <ActivityFeed
                data={
                  favorites
                    ? favoritesTraderInsightsQuery.data?.activity_feed
                    : traderInsightsQuery.data?.activity_feed
                }
                isLoading={
                  favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
                }
              />
            </Dropdown>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Traders</title>
      </Head>

      <div className="flex min-h-0 flex-1">
        {selected === 'Traders' ? (
          <TradersTable protocols={selectedProtocols} />
        ) : selected === 'Insights' ? (
          <TraderInsights
            tableData={favorites ? favoritesTraderInsightsQuery.data : traderInsightsQuery.data}
            isLoading={
              favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
            }
          />
        ) : (
          <ActivityFeed
            data={
              favorites
                ? favoritesTraderInsightsQuery.data?.activity_feed
                : traderInsightsQuery.data?.activity_feed
            }
            isLoading={
              favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
            }
          />
        )}
      </div>

      <div className="flex h-12 w-full shrink-0 border-t border-border-secondary bg-background">
        {navItems.map((entry) => (
          <button
            key={entry.text}
            onClick={() => setSelected(entry.text)}
            className={cn(
              'text-xxs relative flex flex-1 cursor-pointer flex-col items-center justify-center whitespace-nowrap px-2 pb-2 pt-1.5 transition',
              selected === entry.text ? 'font-semibold text-primary' : 'text-text-secondary'
            )}
          >
            <entry.Icon size={16} className="shrink-0" />

            <p>{entry.text.toUpperCase()}</p>

            {selected === entry.text && (
              <motion.span
                layoutId="underline-tab"
                transition={{ duration: 0.3 }}
                className={cn('absolute inset-x-0 top-0 z-10 h-0.5 bg-primary')}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Traders
