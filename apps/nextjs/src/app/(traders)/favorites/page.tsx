"use client"

import { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import { Check, Crosshair, SortDescIcon, User } from "lucide-react"

import { useGetUserLists } from "./_hooks"
import useFavoritesQueryState from "./_hooks/useFavoritesQueryState"

import FiltersSheet from "../perps/_components/FiltersSheet"
import FlashBuySheet from "../perps/_components/FlashBuySheet"
import { sortByArray } from "../perps/_components/PerpsTable"
import PerpsFavorites from "./_components/PerpsFavorites"
import SpotFavorites from "./_components/SpotFavorites"
import BottomMenu, { BottomMenuRoute } from "~/components/BottomMenu"
import MainTab from "~/components/MainTab"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const navItems: BottomMenuRoute[] = [
  { text: "Futures Traders", Icon: User },
  { text: "Insights", Icon: Crosshair },
]

const FavoritesPage = () => {
  const [{ listIdx, openOrders, sortBy, tab }, setParams] = useFavoritesQueryState()

  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState("Futures Traders")

  const wallet = useAccountStore((s) => s.wallet)
  const { cleanupLastSeen } = useAccountStore((s) => s.actions)

  const isDesktop = useIsDesktop()

  const { data: favoritesLists } = useGetUserLists()

  const selectedList = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0 || listIdx === 0) {
      return null
    }

    return favoritesLists[listIdx - 1] // TODO: fix favorites index based search
  }, [favoritesLists, listIdx])

  useEffect(() => {
    cleanupLastSeen()
  }, [cleanupLastSeen])

  return (
    <div className="flex size-full flex-col lg:gap-3 lg:px-6 lg:pb-6 lg:pt-2">
      <Head>
        <title>Favorites</title>
      </Head>

      {isDesktop ? (
        <>
          <div className="flex items-center justify-between px-4">
            <MainTab
              role="trade-sheet-tab"
              className="mt-2"
              activeTab={tab}
              onChange={(val) => setParams({ tab: val })}
              tabs={[
                {
                  label: `Perps Favorites${selectedList ? ` (${selectedList.favorite_list_name})` : ""}`,
                  value: "perps",
                },
                {
                  label: `Spot Favorites${selectedList ? ` (${selectedList.favorite_list_name})` : ""}`,
                  value: "spot",
                },
              ]}
            />

            <FlashBuySheet />
          </div>

          {tab === "perps" ? <PerpsFavorites /> : <SpotFavorites />}
        </>
      ) : (
        <>
          <div className="flex items-center justify-between border-b border-border-background px-3 py-[10px]">
            <Select
              defaultValue={openOrders ? "open" : "all"}
              onValueChange={(val) => setParams({ openOrders: val === "open" ? true : false })}
            >
              <SelectTrigger size="sm" className="border-none">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Traders</SelectItem>
                <SelectItem value="favorites" disabled={!wallet}>
                  Favorites
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="flex">
              <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger className="p-2">
                  <SortDescIcon size={16} />
                </PopoverTrigger>

                <PopoverContent align="end">
                  {sortByArray.map((entry) => (
                    <button
                      onClick={async () => {
                        await setParams({ sortBy: entry })
                        setIsOpen(false)
                      }}
                      key={entry}
                      className={cn(
                        "relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs outline-none focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50 lg:text-sm"
                      )}
                    >
                      Highest {statsKeysLabelMap[entry as TierStatsKeys]}
                      <span className="absolute right-2 flex size-3.5 items-center justify-center">
                        {sortBy === entry && <Check className="size-4 stroke-primary" />}
                      </span>
                    </button>
                  ))}
                </PopoverContent>
              </Popover>

              <FiltersSheet />
            </div>
          </div>

          <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
        </>
      )}
    </div>
  )
}

export default FavoritesPage
