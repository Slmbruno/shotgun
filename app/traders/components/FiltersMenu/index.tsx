"use client"

import React, { useEffect, useMemo, useState } from "react"
import { parseAsBoolean, parseAsStringEnum, useQueryStates } from "nuqs"

import { Button, Switch } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Filter, Filters } from "~/constants/filters"
import { envEnabledProtocols, ProtocolKeys, PROTOCOLS } from "~/constants/protocols"
import { useSettingsStore } from "~/stores"
import { Tier, tierLabelMap } from "~/types"
import FilterItem from "./FilterItem"
import ProtocolsDialog from "./ProtocolsDialog"

type Props = {
  filters: Filters
  selectedProtocols: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
  onSubmit?: () => void
}

const FiltersMenu = ({ filters, selectedProtocols, onSubmit }: Props) => {
  const [{ openOrders, tier }, setParams] = useQueryStates({
    openOrders: parseAsBoolean.withDefault(false),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
  })

  const [activeFilters, setActiveFilters] = useState(Object.values(filters))

  const { setFilters } = useSettingsStore((s) => s.actions)

  const hasChanged = useMemo(() => {
    const deepCompareFilters = (arr1: Filter[], arr2: Filter[]) => {
      return JSON.stringify(arr1) === JSON.stringify(arr2)
    }

    return !deepCompareFilters(Object.values(filters), activeFilters) //TODO
  }, [activeFilters, filters])

  useEffect(() => {
    setActiveFilters(Object.values(filters)) //TODO
  }, [filters])

  const handleFilterUpdate = (
    index: number,
    field: keyof Filter,
    newValue: boolean | number | string
  ) => {
    setActiveFilters((prevFilters) => {
      const newFilters = [...prevFilters]

      newFilters[index] = {
        ...newFilters[index],
        [field]: newValue,
      }

      return newFilters
    })
  }

  const handleRemoveFilter = (index: number) => {
    setActiveFilters((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="relative flex h-full flex-col">
      <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
        <div className="flex w-full items-center justify-between gap-4 border-b border-border-background px-3 py-2">
          <p>Open Orders</p>

          <div className="grid h-10 place-content-center">
            <Switch
              checked={openOrders}
              onCheckedChange={() => setParams({ openOrders: !openOrders })}
            />
          </div>
        </div>
        <div className="flex w-full items-center gap-4 border-b border-border-background px-3 py-2">
          <p className="flex-1">Data Since</p>

          <div className="flex-[2]">
            <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
              <SelectTrigger size="lg" className="w-full">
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
        <div className="flex w-full items-center gap-4 border-b border-border-background px-3 py-2">
          <p className="flex-1">Protocols</p>

          <div className="flex flex-[2] items-center">
            <ProtocolsDialog
              items={envEnabledProtocols.map((key) => PROTOCOLS[key])}
              itemsState={selectedProtocols}
            />
          </div>
        </div>

        {Object.values(activeFilters).map((entry, index) => (
          <FilterItem
            key={entry.filter}
            index={index}
            filter={entry}
            onUpdate={handleFilterUpdate}
            onRemove={handleRemoveFilter}
          />
        ))}
      </div>

      <div className="bottom-0 flex gap-6 border-t border-border-background px-4 py-3">
        {/* <AddFilterDialog activeFiltersState={[activeFilters, setActiveFilters]} /> */}

        <Button
          disabled={!hasChanged}
          onClick={() => {
            setFilters(
              activeFilters.reduce(
                (acc, entry) => ({ ...acc, [entry.filter]: entry }),
                {} as Filters
              )
            )
            onSubmit && onSubmit()
          }}
          className="flex-1"
        >
          Save
        </Button>
      </div>
    </div>
  )
}

export default FiltersMenu
