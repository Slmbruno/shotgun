"use client"

import React, { useMemo, useState } from "react"
import { usePathname } from "next/navigation"
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsStringEnum,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { useIsDesktop } from "~/hooks"

import { Button, Checkbox, Input, Switch } from "~/components/ui"
import { DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Filter, FILTER_DEFAULTS, Filters } from "@shotgun/constants/filters"
import { filterTypeLabelMap, SortDir, statsKeysLabelMap, Tier, tierLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"
import { useSettingsStore } from "~/stores"
import ProtocolsDropdown from "./ProtocolsDropdown"

type Props = {
  modal?: boolean
  onSubmit?: () => void
}

const FiltersMenu = ({ modal = false, onSubmit }: Props) => {
  const [{ openOrders, tier, protocols }, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(0),
    openOrders: parseAsBoolean.withDefault(false),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols
    ),
    sortDir: parseAsStringLiteral(Object.values(SortDir)).withDefault(SortDir.DESC),
  })

  const filters = useSettingsStore((s) => s.filters)
  const { setFilters, resetPagination } = useSettingsStore((s) => s.actions)

  const pathname = usePathname()
  const isDesktop = useIsDesktop()
  const [isOpenOrders, setIsOpenOrders] = useState(openOrders)
  const [selectedTier, setSelectedTier] = useState(tier)
  const [selectedProtocols, setSelectedProtocols] = useState<ProtocolKeys[]>(protocols)

  const filterState = useMemo(
    () =>
      Object.values(filters).concat(
        Object.values(FILTER_DEFAULTS).filter((entry) => !filters[entry.filter])
      ),
    [filters]
  )

  const [activeFilters, setActiveFilters] = useState(filterState)

  const hasChanged = useMemo(() => {
    const deepCompareFilters = (arr1: Filter[], arr2: Filter[]) => {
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
    field: keyof Filter,
    newValue: boolean | number | string
  ) => {
    setActiveFilters((prevFilters) => {
      const newFilters = [...prevFilters]

      if (newFilters[index]) {
        newFilters[index] = {
          ...newFilters[index],
          [field]: newValue,
        }
      }

      return newFilters
    })
  }

  const handleRemoveFilter = (index: number) => {
    setActiveFilters((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmitClick = async () => {
    setFilters(
      activeFilters.reduce((acc, entry) => ({ ...acc, [entry.filter]: entry }), {} as Filters)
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
        {(env.NEXT_PUBLIC_DEV_ENV === "true" || !pathname.includes("spots")) && (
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
                {Object.values(Tier).map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {tierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {(env.NEXT_PUBLIC_DEV_ENV === "true" || !pathname.includes("spots")) && (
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

const FilterItem = ({
  filter,
  index,
  onUpdate,
  onSubmit,
}: {
  filter: Filter
  index: number
  onUpdate: (index: number, field: keyof Filter, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
  onSubmit: () => void
}) => {
  const [inputValue, setInputValue] = useState(String(filter.value))
  const pathname = usePathname()
  return (
    <div className="flex w-full gap-4 px-4 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() => onUpdate(index, "isActive", !filter.isActive)}
        />
        <p className={cn(filter.isActive ? "" : "opacity-50")}>
          {pathname.includes("spots") && statsKeysLabelMap[filter.filter] === "Avg. Vol"
            ? "Avg. Order"
            : statsKeysLabelMap[filter.filter]}
        </p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <Input
          className="w-full"
          value={inputValue}
          disabled={!filter.isActive}
          inputClassname="text-right"
          sufix={filter.symbol}
          prefix={filterTypeLabelMap[filter.type]}
          onChange={(e) => {
            setInputValue(e.target.value)
            onUpdate(index, "value", Number(e.target.value))
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault() // Prevent default behavior (e.g., newline in textarea)
              onSubmit() // Trigger the form submission
            }
          }}
        />
      </div>
    </div>
  )
}

export default FiltersMenu
