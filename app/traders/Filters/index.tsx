'use client'

import React, { useState } from 'react'
import { X } from 'react-feather'
import { Checkbox } from '@radix-ui/react-checkbox'

import FiltersDialog from './FiltersDialog'
import AddFilterDialog from './AddFilterDialog'
import { Button, Input, TabButton } from '../../../components/ui'

import { MARKETS, MarketKeys } from '../../../constants/markets'

type FilterProps = {
  name: string
  type?: FilterType
  defaultValue?: number
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
  onClick: () => void
}

const Filter = ({ name, selectedProtocols, defaultValue, type, onClick }: FilterProps) => {
  const [inputValue, setInputValue] = useState(String(defaultValue))

  // const [filter, setFilter] = useState({ filter: 'pnl', type: 'GT', value: defaultValue })

  return (
    <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox />
        <p>{name}</p>
      </div>

      <div className="flex flex-[2] items-center">
        {type === 'input' ? (
          <Input
            prefix=">="
            className="w-full"
            inputClassname="text-right"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        ) : (
          <FiltersDialog items={Object.values(MARKETS)} itemsState={selectedProtocols} />
        )}

        <button className="p-3" onClick={onClick}>
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

const tabs = ['Custom'] as const
type Tab = (typeof tabs)[number]

type FilterType = 'input'

interface Filter {
  name: string
  type?: FilterType
  active: boolean
  value?: number
  selectedProtocols?: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

type Props = {
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const Filters = ({ selectedProtocols }: Props) => {
  const filters: Filter[] = [
    {
      name: 'Protocols',
      active: true,
      selectedProtocols: selectedProtocols,
    },
    {
      name: 'Runtime',
      active: true,
      type: 'input',
      value: 10,
    },
    {
      name: 'Trades',
      type: 'input',
      active: true,
      value: 2,
    },
    {
      name: 'Avg. Volume',
      type: 'input',
      active: true,
      value: 100,
    },
  ]

  const [activeTab, setActiveTab] = useState<Tab>('Custom')
  const [activeFilters, setActiveFilters] = useState<string[]>(['Protocols', 'Runtime'])

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-col">
        <div className="flex gap-2 p-3">
          {tabs.map((tab) => (
            <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        <AddFilterDialog
          filters={filters.map((e) => e.name)}
          activeFilters={[activeFilters, setActiveFilters]}
        />

        <div className="overflow-y-scroll">
          {filters
            .filter((e) => activeFilters.includes(e.name))
            .map((entry) => (
              <Filter
                key={entry.name}
                type={entry.type}
                name={entry.name}
                defaultValue={entry.value}
                selectedProtocols={selectedProtocols}
                onClick={() => setActiveFilters((prev) => prev.filter((e) => e !== entry.name))}
              />
            ))}
        </div>
      </div>

      <div className="flex gap-6 border-t border-border-background px-4 py-3">
        <Button variant="clear" className="flex-1">
          Reset
        </Button>

        <Button disabled className="flex-1">
          Save
        </Button>
      </div>
    </div>
  )
}

export default Filters
