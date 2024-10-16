'use client'

import { useMemo, useState } from 'react'
import Head from 'next/head'
import { Crosshair, User } from 'lucide-react'
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useIsDesktop } from '../../hooks'
import { useTraderInsightsQuery } from '../../hooks/queries'
import useGetFavoritesList from './Favorites/useGetFavoritesList'
import useFavoritesTraderInsightsQuery from '../../hooks/queries/useFavoritesTraderInsightsQuery'

import Favorites from './Favorites'
import FiltersMenu from './FiltersMenu'
import TradersTable from './TradersTable'
import TraderInsights from './TraderInsights'
import Dropdown from '../../components/Dropdown'
import ConnectButton from '../../components/ConnectButton'
import BottomMenu, { BottomMenuRoute } from '../../components/BottomMenu'

import { Tier } from '../../types'
import { ProtocolKeys } from '../../constants/protocols'
import useSettingsStore from '../../stores/useSettingsStore'

const navItems: BottomMenuRoute[] = [
  { text: 'Traders', Icon: User },
  { text: 'Insights', Icon: Crosshair },
  // { text: 'Feed', Icon: Radio },
]

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>([])
  const [selected, setSelected] = useState('Traders')

  const [{ tier, favorites }, setParams] = useQueryStates({
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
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
    //TODO :enabled only when isFavorites
  )

  if (isDesktop) {
    return (
      <div className="flex size-full flex-col">
        <Head>
          <title>Traders</title>
        </Head>

        <div className="flex h-full">
          <div className="flex h-full min-w-0 flex-1">
            <TradersTable
              tier={tier}
              protocols={selectedProtocols}
              setTier={(tier) => setParams({ tier })}
            />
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
                <FiltersMenu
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

            {/* <Dropdown name="Activity Feed" show={false}>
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
            </Dropdown> */}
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
        {
          selected === 'Traders' ? (
            <TradersTable
              protocols={selectedProtocols}
              tier={tier}
              setTier={(tier) => setParams({ tier })}
            />
          ) : (
            <TraderInsights
              tableData={favorites ? favoritesTraderInsightsQuery.data : traderInsightsQuery.data}
              isLoading={
                favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
              }
            />
          )
          // : (
          //   <ActivityFeed
          //     data={
          //       favorites
          //         ? favoritesTraderInsightsQuery.data?.activity_feed
          //         : traderInsightsQuery.data?.activity_feed
          //     }
          //     isLoading={
          //       favorites ? favoritesTraderInsightsQuery.isLoading : traderInsightsQuery.isLoading
          //     }
          //   />
          // )
        }
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default Traders
