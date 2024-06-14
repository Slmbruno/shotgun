'use client'

import React, { useState } from 'react'
import { Plus, X } from 'react-feather'

import FiltersDialog from './FiltersDialog'
import { Button, Checkbox, Input, TabButton } from '../../components/ui'

import { MARKETS, MarketKeys } from '../../constants/markets'

const InputFilter = ({
  name,
  defaultValue,
}: {
  name: string
  defaultValue: number
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}) => {
  const [inputValue, setInputValue] = useState(String(defaultValue))

  return (
    <div className="flex w-full gap-4 px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox />
        <p>{name}</p>
      </div>

      <div className="flex flex-[2] items-center">
        <Input
          prefix=">="
          className="w-full"
          inputClassname="text-right"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />

        <button className="p-3">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

const Filter = ({
  name,
  selectedProtocols,
}: {
  name: string
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}) => (
  <div className="flex w-full gap-4 px-3 py-2">
    <div className="flex flex-1 items-center gap-3">
      <Checkbox />
      <p>{name}</p>
    </div>

    <div className="flex flex-[2] items-center">
      <FiltersDialog items={Object.values(MARKETS)} itemsState={selectedProtocols} />

      <button className="p-3">
        <X size={16} />
      </button>
    </div>
  </div>
)

const tabs = ['Custom'] as const
type Tab = (typeof tabs)[number]

type Props = {
  selectedProtocols: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const Filters = ({ selectedProtocols }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('Custom')

  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-2 p-3">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      <div className="flex items-center gap-2 border-y border-border-background px-3 py-4 text-primary-dark">
        <Plus size={20} />
        <p>Add Filter</p>
      </div>

      <div className="overflow-y-scroll">
        <Filter name="Protocols" selectedProtocols={selectedProtocols} />
        <div className="h-px w-full bg-border-background" />
        <InputFilter name="Runtime" selectedProtocols={selectedProtocols} defaultValue={10} />
        <div className="h-px w-full bg-border-background" />
        <InputFilter name="Trades" selectedProtocols={selectedProtocols} defaultValue={2} />
        <div className="h-px w-full bg-border-background" />
        <InputFilter name="Avg. Volume" selectedProtocols={selectedProtocols} defaultValue={100} />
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
