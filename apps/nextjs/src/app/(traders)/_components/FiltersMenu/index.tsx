"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import { PerpsFilterKey } from "node_modules/@shotgun/types/src/perps"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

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

import { SortDir, Tier, tierLabelMap } from "@shotgun/types"
import { Filter, Filters } from "@shotgun/types/filters"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { SpotFilterKey } from "@shotgun/types/spot"

import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import FilterItem from "./FilterItem"
import ProtocolsDropdown from "./ProtocolsDropdown"
import SpotFilter from "./SpotFilter"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  modal?: boolean
  onSubmit?: () => void

  filters: Filters<T>
  defaults: Filters<T>
  setFilters: (filters: Filters<T>) => void

  resetPagination: () => void
}

const FiltersMenu = <T extends PerpsFilterKey | SpotFilterKey>({
  filters,
  modal,
  resetPagination,
  setFilters,
  onSubmit,
  defaults,
}: Props<T>) => {
  const pathname = usePathname()

  const [{ openOrders, tier, protocols }, setParams] = useQueryStates({
    // TODO
    page: parseAsInteger.withDefault(0),
    openOrders: parseAsBoolean.withDefault(false),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(
      pathname.includes("spot") ? Tier.WEEK : Tier.ALL_TIME
    ),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols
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

    const haveFiltersChanged = !deepCompareFilters(filterState, activeFilters)
    const haveProtocolChanged = !selectedProtocols.every((entry) => protocols.includes(entry))
    const haveProtocolsLengthChanged = selectedProtocols.length !== protocols.length
    const hasTierChanged = selectedTier !== tier
    const hasOpenOrdersChanged = isOpenOrders !== openOrders

    return (
      haveFiltersChanged ||
      hasOpenOrdersChanged ||
      hasTierChanged ||
      haveProtocolChanged ||
      haveProtocolsLengthChanged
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
    <div className="relative flex h-full flex-col">
      {!isDesktop && modal && (
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>
      )}

      <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
        {!pathname.includes("spot") && (
          <div className="flex w-full items-center justify-between gap-4 px-4 py-2">
            <p>Open Orders</p>

            <div className="grid h-10 place-content-center">
              <Switch
                checked={isOpenOrders}
                onCheckedChange={() => setIsOpenOrders((prev) => !prev)}
              />
            </div>
          </div>
        )}

        <div className="flex w-full items-center gap-4 px-4 py-2">
          <p className="flex-1">Data Since</p>

          <div className="flex-1">
            <Select
              defaultValue={selectedTier}
              onValueChange={(val) => setSelectedTier(val as Tier)}
            >
              <SelectTrigger className="w-full justify-end">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Tier).map(
                  (entry) =>
                    (!pathname.includes("spot") ||
                      env.NEXT_PUBLIC_DEV_ENV !== "true" ||
                      (pathname.includes("spot") &&
                        (entry === Tier.WEEK || entry === Tier.MONTH))) && (
                      <SelectItem key={entry} value={entry}>
                        {tierLabelMap[entry]}
                      </SelectItem>
                    )
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {!pathname.includes("spot") && (
          <div className="flex w-full items-center gap-4 px-4 py-2">
            <p className="flex-1">Protocols</p>

            <div className="flex-1">
              <ProtocolsDropdown
                selectedProtocols={selectedProtocols}
                setSelectedProtocols={setSelectedProtocols}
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

        <Separator />

        <FeatureEnabled featureFlag="QA_TESTING">
          {pathname.includes("spot") && <SpotFilter />}
        </FeatureEnabled>
      </div>

      <div className="bottom-0 flex gap-6 border-t border-white/5 p-4">
        <Button
          type="submit"
          disabled={!hasChanged}
          onClick={onSubmitClick}
          className="flex-1 !bg-primary"
        >
          Save
        </Button>
      </div>
    </div>
  )
}

export default FiltersMenu
