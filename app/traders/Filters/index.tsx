'use client'

import React, { useEffect, useState } from 'react'
import { X } from 'react-feather'

import FiltersDialog from './FiltersDialog'
import AddFilterDialog from './AddFilterDialog'
import { Button, Checkbox, Input, TabButton } from '../../../components/ui'

import { useSettingsStore } from '../../../stores'
import { MARKETS, MarketKeys } from '../../../constants/markets'
import { TradersFilter } from '../../../stores/useSettingsStore'
import { filterTypeLabelMap } from '../../../types'

type FilterProps = {
  filter: TradersFilter
  onRemove: () => void
  onCheckedChange: () => void
}

const Filter = ({ filter, onCheckedChange, onRemove }: FilterProps) => {
  const [inputValue, setInputValue] = useState(String(filter.value))

  return (
    <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          className="p-2 hover:!bg-inherit"
          // checked={selectedFilters.some((filter) => filter.filter === 'Protocols')}
          onCheckedChange={onCheckedChange}
        />
        <p>{filter.filter}</p>
      </div>

      <div className="flex flex-[2] items-center">
        <Input
          prefix={filterTypeLabelMap[filter.type]}
          className="w-full"
          inputClassname="text-right"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />

        <button className="p-3" onClick={onRemove}>
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

const tabs = ['Custom'] as const
type Tab = (typeof tabs)[number]

type Props = {
  filters: TradersFilter[]
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const Filters = ({ filters, selectedProtocols }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('Custom')

  const [activeFilters, setActiveFilters] = useState(filters)

  const { setFilters, resetFilters } = useSettingsStore((s) => s.actions)

  useEffect(() => {
    setActiveFilters(filters)
  }, [filters])

  console.log(filters)
  console.log('activeFilters =>', activeFilters)

  return (
    <div className="relative flex h-full flex-col justify-between">
      <div>
        <div className="flex gap-2 p-3">
          {tabs.map((tab) => (
            <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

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

          {activeFilters.map((entry) => (
            <Filter
              key={entry.filter}
              filter={entry}
              onCheckedChange={() => {}}
              onRemove={() =>
                setActiveFilters((prev) => prev.filter((e) => e.filter !== entry.filter))
              }
            />
          ))}
        </div>
      </div>

      <div className="flex gap-6 border-t border-border-background px-4 py-3">
        <Button variant="clear" onClick={resetFilters} className="flex-1">
          Reset
        </Button>

        <Button onClick={() => setFilters(activeFilters)} className="flex-1">
          Save
        </Button>
      </div>
    </div>
  )
}

export default Filters
