'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { X } from 'react-feather'

import FiltersDialog from './FiltersDialog'
import AddFilterDialog from './AddFilterDialog'
import { Button, Checkbox, Input } from '../../../components/ui'

import { useSettingsStore } from '../../../stores'
import { filterTypeLabelMap, statsKeysLabelMap } from '../../../types'
import { MARKETS, MarketKeys } from '../../../constants/markets'
import { TradersFilter, TradersFilters } from '../../../constants/filters'

type FilterProps = {
  filter: TradersFilter
  activeFiltersState: [TradersFilters, React.Dispatch<React.SetStateAction<TradersFilters>>]
}

const Filter = ({ filter, activeFiltersState }: FilterProps) => {
  const [, setActiveFilters] = activeFiltersState // TODO
  const [inputValue, setInputValue] = useState(String(filter.value))

  return (
    <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() =>
            setActiveFilters((prev) =>
              Object.fromEntries(
                Object.entries(prev).map(([key, entry]) => [
                  key,
                  entry.filter === filter.filter
                    ? {
                        ...entry,
                        isActive: !entry.isActive,
                      }
                    : entry,
                ])
              )
            )
          }
        />
        <p>{statsKeysLabelMap[filter.filter]}</p>
      </div>

      <div className="flex flex-[2] items-center">
        <Input
          prefix={filterTypeLabelMap[filter.type]}
          className="w-full"
          inputClassname="text-right"
          value={inputValue}
          sufix={filter.symbol}
          onChange={(e) => {
            setInputValue(e.target.value)
            setActiveFilters((prev) =>
              Object.fromEntries(
                Object.entries(prev).map(([key, entry]) => [
                  key,
                  entry.filter === filter.filter
                    ? { ...entry, value: Number(e.target.value) }
                    : entry,
                ])
              )
            )
          }}
        />

        <button
          className="p-3"
          onClick={() =>
            setActiveFilters((prev) =>
              Object.values(prev).reduce((acc, entry) => {
                if (entry.filter === filter.filter) {
                  return acc
                }

                return { ...acc, [entry.filter]: entry }
              }, {} as TradersFilters)
            )
          }
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

// const tabs = ['Custom'] as const
// type Tab = (typeof tabs)[number]

type Props = {
  filters: TradersFilters
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
  onSubmit?: () => void
}

const Filters = ({ filters, selectedProtocols, onSubmit }: Props) => {
  // const [activeTab, setActiveTab] = useState<Tab>('Custom')
  const [activeFilters, setActiveFilters] = useState(filters)

  const hasChanged = useMemo(() => {
    console.log('WTF')
    console.log(Object.keys(filters).length !== Object.keys(activeFilters).length)
    console.log(Object.keys(activeFilters).every((e) => Object.keys(filters).includes(e)))

    if (
      Object.keys(filters).length !== Object.keys(activeFilters).length ||
      !Object.keys(activeFilters).every((e) => Object.keys(filters).includes(e))
    )
      return true

    // TODO
    // return Object.entries(filters).forEach(([key, entry]) => {
    //   const filter = key as keyof TradersFilters

    //   if (activeFilters[filter]) {
    //     // Check if all properties of `entry` are equal to the corresponding properties in `activeFilters[filter]`
    //     const entryMatches = Object.keys(entry).every(
    //       (property) => entry[property] === activeFilters[filter][property]
    //     )

    //     if (entryMatches) {
    //       return true
    //     }
    //   }

    //   return false
    // })

    return false
  }, [activeFilters, filters])

  const { setFilters } = useSettingsStore((s) => s.actions)

  useEffect(() => {
    setActiveFilters(filters) //TODO
  }, [filters])

  console.log(Object.keys(activeFilters))
  console.log(Object.keys(filters))

  return (
    <div className="relative flex h-full flex-col">
      <div className="custom-scrollbar min-h-0 flex-1 overflow-auto">
        <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
          <div className="flex flex-1 items-center gap-3">
            <p>Protocols</p>
          </div>

          <div className="flex flex-[2] items-center">
            <FiltersDialog items={Object.values(MARKETS)} itemsState={selectedProtocols} />
          </div>
        </div>

        {Object.values(activeFilters).map((entry) => (
          <Filter
            key={entry.filter}
            filter={entry}
            activeFiltersState={[activeFilters, setActiveFilters]}
          />
        ))}
      </div>

      <div className="bottom-0 flex gap-6 border-t border-border-background px-4 py-3">
        <AddFilterDialog activeFiltersState={[activeFilters, setActiveFilters]} />

        <Button
          disabled={!hasChanged}
          onClick={() => {
            setFilters(activeFilters)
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

export default Filters
