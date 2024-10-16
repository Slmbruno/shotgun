'use client'

import React, { useEffect, useMemo, useState } from 'react'

import FilterItem from './FilterItem'
import ProtocolsDialog from './ProtocolsDialog'
import AddFilterDialog from './AddFilterDialog'
import { Button, Switch } from '../../../components/ui'
import { Filter, Filters } from '../../../constants/filters'

import { useSettingsStore } from '../../../stores'
import { PROTOCOLS, ProtocolKeys, envEnabledProtocols } from '../../../constants/protocols'
import { parseAsBoolean, useQueryStates } from 'nuqs'

type Props = {
  filters: Filters
  selectedProtocols: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
  onSubmit?: () => void
}

const FiltersMenu = ({ filters, selectedProtocols, onSubmit }: Props) => {
  const [{ openOrders }, setParams] = useQueryStates({
    openOrders: parseAsBoolean.withDefault(false),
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
        <AddFilterDialog activeFiltersState={[activeFilters, setActiveFilters]} />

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
