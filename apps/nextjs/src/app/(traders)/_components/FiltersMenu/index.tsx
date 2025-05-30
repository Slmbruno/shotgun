"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { Filter as FilterIcon } from "lucide-react"
import { PerpsFilterKey } from "node_modules/@shotgun/types/src/perps"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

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

import { SortDir, SpotTier, spotTierLabelMap, Tier, tierLabelMap } from "@shotgun/types"
import { Filter, Filters } from "@shotgun/types/filters"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { SpotFilterKey } from "@shotgun/types/spot"

import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FilterItem from "./FilterItem"
import ProtocolsPopover from "./ProtocolsPopover"
import SpotFilter from "./SpotFilter"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  modal?: boolean
  onSubmit?: () => void

  filters: Filters<T>
  defaults: Filters<T>
  setFilters: (filters: Filters<T>) => void

  resetPagination: () => void
  resetFilters: () => void
}

const FiltersMenu = <T extends PerpsFilterKey | SpotFilterKey>({
  filters,
  modal,
  resetPagination,
  setFilters,
  resetFilters,
  onSubmit,
  defaults,
}: Props<T>) => {
  const pathname = usePathname()

  const isSpot = pathname.includes("spot")

  const [{ openOrders, tier, protocols }, setParams] = useQueryStates({
    // TODO
    page: parseAsInteger.withDefault(0),
    openOrders: parseAsBoolean.withDefault(false),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(isSpot ? Tier.WEEK : Tier.ALL_TIME),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols.filter((entry) => entry !== ProtocolKeys.HYPERLIQUID)
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })
  const [isOpenOrders, setIsOpenOrders] = useState(openOrders)
  const [selectedTier, setSelectedTier] = useState(tier)
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>(protocols)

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

  const [activeFilters, setActiveFilters] = useState(filterState)

  const hasChanged = useMemo(() => {
    const deepCompareFilters = (arr1: Filter<T>[], arr2: Filter<T>[]) => {
      return JSON.stringify(arr1) === JSON.stringify(arr2)
    }

    return (
      !deepCompareFilters(filterState, activeFilters) ||
      JSON.stringify(selectedProtocols) !== JSON.stringify(protocols) ||
      selectedTier !== tier ||
      isOpenOrders !== openOrders
    )
  }, [
    activeFilters,
    filterState,
    isOpenOrders,
    openOrders,
    protocols,
    selectedProtocols,
    selectedTier,
    tier,
  ])

  const handleFilterUpdate = (
    index: number,
    field: keyof Filter<T>,
    newValue: boolean | number | string
  ) => {
    setActiveFilters((prevFilters) => {
      const newFilters = [...prevFilters]

      if (newFilters[index]) {
        newFilters[index] = { ...newFilters[index], [field]: newValue }
      }

      return newFilters
    })
  }

  const handleRemoveFilter = (index: number) => {
    setActiveFilters((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmitClick = async () => {
    setFilters(
      activeFilters.reduce((acc, entry) => ({ ...acc, [entry.filter]: entry }), {} as Filters<T>)
    )

    resetPagination()

    await setParams({
      page: 0,
      openOrders: isOpenOrders,
      tier: selectedTier,
      protocols: selectedProtocols,
      sortDir: SortDir.DESC,
    })

    onSubmit && onSubmit()
  }

  return (
    <Card title="Filters" className="flex min-h-0 flex-1 flex-col">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FilterIcon className="stroke-muted-foreground size-4" />
            Filters
          </div>
          <div className="flex">
            <Button
              size="sm"
              type="submit"
              onClick={async () => {
                resetFilters()
                resetPagination()
                await setParams(null)
              }}
              variant="ghost"
            >
              Reset
            </Button>
            <Button
              size="sm"
              type="submit"
              disabled={!hasChanged}
              onClick={onSubmitClick}
              variant="ghost"
              className="text-primary"
            >
              Apply
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="relative flex min-h-0 flex-1 flex-col !p-0">
        {!isDesktop && modal && (
          <DialogHeader>
            <DialogTitle>Filters</DialogTitle>
          </DialogHeader>
        )}

        <div className="custom-scrollbar h-full overflow-auto">
          {!isSpot && (
            <div className="flex w-full items-center justify-between gap-4 px-4 py-3">
              <p className="text-muted-foreground">Open Orders</p>

              <div className="grid place-content-center">
                <Switch
                  checked={isOpenOrders}
                  onCheckedChange={() => setIsOpenOrders((prev) => !prev)}
                />
              </div>
            </div>
          )}

          <div className="flex w-full items-center gap-4 px-4 py-2">
            <p className="text-muted-foreground flex-1">Data Since</p>

            <div className="flex-1">
              <Select
                defaultValue={selectedTier}
                onValueChange={(val) => setSelectedTier(val as Tier)}
              >
                <SelectTrigger className="w-full">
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
              <p className="text-muted-foreground flex-1">Protocols</p>

              <div className="flex-1">
                <ProtocolsPopover
                  selectedProtocols={selectedProtocols}
                  setSelectedProtocols={setSelectedProtocols}
                  setActiveFilters={setActiveFilters}
                />
              </div>
            </div>
          )}

          <form onSubmit={onSubmitClick}>
            {activeFilters.map((entry, index) => (
              <FilterItem
                key={entry.filter}
                index={index}
                filter={entry}
                onUpdate={handleFilterUpdate}
                onRemove={handleRemoveFilter}
                onSubmit={onSubmitClick}
              />
            ))}
          </form>

          {isSpot && (
            <FeatureEnabled featureFlag="QA_TESTING">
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
