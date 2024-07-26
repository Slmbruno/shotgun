'use client'

import React, { useEffect, useState } from 'react'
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

  const { setFilters, resetFilters } = useSettingsStore((s) => s.actions)

  useEffect(() => {
    setActiveFilters(filters)
  }, [filters])

  return (
    <div className="relative flex h-full flex-col justify-between">
      <div>
        {/* <div className="flex gap-2 p-3">
          {tabs.map((tab) => (
            <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div> */}

        <AddFilterDialog activeFiltersState={[activeFilters, setActiveFilters]} />

        <div className="custom-scrollbar">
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
      </div>

      <div className="flex gap-6 border-t border-border-background px-4 py-3">
        <Button
          variant="clear"
          onClick={() => {
            resetFilters()
            onSubmit && onSubmit()
          }}
          className="flex-1"
        >
          Reset
        </Button>

        <Button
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
