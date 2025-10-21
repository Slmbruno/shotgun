"use client"

import React, { useMemo } from "react"
import { Filter as FilterIcon, RefreshCcw } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import usePerpsQueryState from "../../perps/_hooks/usePerpsQueryState"
import useSpotQueryState from "../../spot/_hooks/useSpotQueryState"

import { Card, CardContent, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button, Separator, Switch } from "~/components/ui"
import { DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { SpotTier, spotTierLabelMap, Tier, tierLabelMap } from "@shotgun/types"
import { Filter, Filters } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"
import { usePerpsStore, useSpotStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FilterItem from "./FilterItem"
import ProtocolsPopover from "./ProtocolsPopover"
import SpotFilter from "./SpotFilter"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  modal?: boolean

  filters: Filters<T>
  defaults: Filters<T>

  resetPagination: () => void
  setFilter: (filter: T, key: keyof Filter<T>, value: boolean | number | string) => void
  resetFilters: () => void
}

const FiltersMenu = <T extends PerpsFilterKey | SpotFilterKey>({
  filters,
  modal,
  resetPagination,
  resetFilters,
  defaults,
  setFilter,
}: Props<T>) => {
  const [traderType] = useQueryState(
    "traderType",
    parseAsStringEnum(["Spot", "Perps"]).withDefault("Spot")
  )

  const { toggleTopTraders, toggleKolTraders } = useSpotStore((s) => s.actions)

  const tier = usePerpsStore((s) => s.tier)
  const openOrders = usePerpsStore((s) => s.openOrders)

  const { toggleOpenOrders, setTier } = usePerpsStore((s) => s.actions)

  const [{ topTraders, kolTraders }, setSpotParams] = useSpotQueryState()
  const [, setPerpsParams] = usePerpsQueryState()

  const isSpot = traderType === "Spot"

  const isDesktop = useIsDesktop()

  const filterState: Filter<T>[] = useMemo(
    () =>
      Object.values(filters).concat(
        Object.values(defaults).filter((entry) => {
          const filter = entry as Filter<T>

          return !filters[filter.filter]
        })
      ) as Filter<T>[],
    [filters, defaults]
  )

  return (
    <Card title="Filters" className="lg:bg-card flex min-h-0 flex-1 flex-col bg-transparent">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilterIcon className="stroke-foreground-tertiary size-4" />
            Filters
          </div>
          <Button
            size="sm"
            type="submit"
            onClick={async () => {
              await Promise.all([
                setSpotParams({ topTraders: true, page: 0, tier: SpotTier.ALL_TIME }),
                setPerpsParams({ openOrders: false, page: 0, tier: Tier.ALL_TIME }),
              ])
              resetFilters()
              resetPagination()
            }}
            variant="ghost"
            className="mr-5 lg:mr-0"
          >
            <RefreshCcw className="size-3" /> Reset
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative flex min-h-0 flex-1 flex-col !p-0">
        {!isDesktop && modal && (
          <DialogHeader className="hidden">
            <DialogTitle>Filters</DialogTitle>
          </DialogHeader>
        )}

        <div className="custom-scrollbar h-full overflow-auto">
          {isSpot ? (
            <>
              <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
                <p className="text-foreground-tertiary flex-1">Top Traders</p>

                <div className="flex flex-1 justify-end">
                  <Switch
                    checked={topTraders}
                    onCheckedChange={async () => {
                      await setSpotParams({ topTraders: !topTraders })
                      toggleTopTraders()
                      resetPagination()
                    }}
                  />
                </div>
              </div>

              <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
                <p className="text-foreground-tertiary flex-1">Kol Traders</p>

                <div className="flex flex-1 justify-end">
                  <Switch
                    checked={kolTraders}
                    onCheckedChange={async () => {
                      await setSpotParams({ kolTraders: !kolTraders })
                      toggleKolTraders()
                      resetPagination()
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
              <p className="text-foreground-tertiary flex-1">Open Orders</p>

              <div className="flex flex-1 justify-end">
                <Switch
                  checked={openOrders}
                  onCheckedChange={async () => {
                    toggleOpenOrders() // Update Zustand
                    await setPerpsParams({ openOrders: !openOrders }) // Update URL
                    resetPagination()
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex w-full items-center gap-4 px-4 py-2">
            <p className="text-foreground-tertiary flex-1">Data Since</p>

            <div className="flex-1">
              <Select
                defaultValue={tier}
                onValueChange={async (val) => {
                  setTier(val as Tier) // Update Zustand
                  await setPerpsParams({ tier: val as Tier }) // Update URL
                  resetPagination()
                }}
              >
                <SelectTrigger className="w-full" disabled={isSpot}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(isSpot ? SpotTier : Tier).map((entry) => (
                    <SelectItem key={entry as SpotTier | Tier} value={entry as SpotTier | Tier}>
                      {isSpot ? spotTierLabelMap[entry as SpotTier] : tierLabelMap[entry as Tier]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {!isSpot && (
            <div className="flex w-full items-center gap-4 px-4 py-2">
              <p className="text-foreground-tertiary flex-1">Protocols</p>

              <div className="flex-1">
                <ProtocolsPopover />
              </div>
            </div>
          )}

          {filterState.map((entry) => (
            <FilterItem key={entry.filter} filter={entry} setFilter={setFilter} />
          ))}

          {isSpot && (
            <FeatureEnabled featureFlag="DEV_ENV">
              <Separator />
              <SpotFilter />
            </FeatureEnabled>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default FiltersMenu
