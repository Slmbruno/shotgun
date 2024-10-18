"use client"

import { useMemo, useState } from "react"
import Head from "next/head"
import { Crosshair, User } from "lucide-react"
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from "nuqs"

import PerpsSwitch from "~/components/PerpsSwitch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import BottomMenu, { BottomMenuRoute } from "../../components/BottomMenu"
import ConnectButton from "../../components/ConnectButton"
import Dropdown from "../../components/Dropdown"
import { ProtocolKeys } from "../../constants/protocols"
import { useIsDesktop } from "../../hooks"
import { useTraderInsightsQuery } from "../../hooks/queries"
import useFavoritesTraderInsightsQuery from "../../hooks/queries/useFavoritesTraderInsightsQuery"
import useSettingsStore from "../../stores/useSettingsStore"
import { Tier, tierLabelMap } from "../../types"
import Favorites from "./Favorites"
import useGetFavoritesList from "./Favorites/useGetFavoritesList"
import FiltersMenu from "./FiltersMenu"
import TraderInsights from "./TraderInsights"
import TradersTable from "./TradersTable"
import ProtocolsDialog from "./TradersTable/ProtocolsDialog"

const navItems: BottomMenuRoute[] = [
  { text: "Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
  // { text: 'Feed', Icon: Radio },
]

const Traders = () => {
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>([])
  const [selected, setSelected] = useState("Traders")

  const [{ tier, favorites, openOrders }, setParams] = useQueryStates({
    favorites: parseAsBoolean,
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    openOrders: parseAsBoolean.withDefault(false),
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
            <div className="flex size-full flex-col">
              <div className="flex items-center justify-between px-5 py-[10px]">
                <PerpsSwitch />

                <div className="flex justify-end gap-4">
                  <Select
                    defaultValue={tier}
                    onValueChange={(val) => setParams({ tier: val as Tier })}
                  >
                    <SelectTrigger className="w-fit">
                      <SelectValue placeholder="Sort By" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(Tier).map((entry) => (
                        <SelectItem key={entry} value={entry}>
                          {tierLabelMap[entry]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <TradersTable tier={tier} protocols={selectedProtocols} />
            </div>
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

      <div className="flex items-center justify-between border-b border-border-background px-3 py-[10px]">
        <Select
          value={openOrders ? "open" : favorites ? "favorites" : "all"}
          onValueChange={(val) =>
            setParams({
              openOrders: val === "open" ? true : false,
              favorites: val === "favorites" ? true : false,
            })
          }
        >
          <SelectTrigger size="sm" className="border-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Traders</SelectItem>
            <SelectItem value="open">Open Orders</SelectItem>
            <SelectItem value="favorites">Favorites</SelectItem>
          </SelectContent>
        </Select>

        <ProtocolsDialog itemsState={[selectedProtocols, setSelectedProtocols]} />
      </div>

      <div className="flex min-h-0 flex-1">
        {
          selected === "Traders" ? (
            <TradersTable tier={tier} protocols={selectedProtocols} />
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
