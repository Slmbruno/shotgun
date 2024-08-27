'use client'

import React, { useState } from 'react'
import { Settings } from 'react-feather'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../components/ui/Dialog'
import { Button } from '../../components/ui'
import FilterRow from '../markets/MarketsTable/FiltersRow'

import { MarketInfo, MarketKeys } from '../../constants/markets'

type Props = {
  items: MarketInfo[]
  itemsState: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const ExchangesDialog = ({ items, itemsState }: Props) => {
  const [activeItems, setActiveItems] = itemsState
  const [selectedItems, setSelectedItems] = useState(activeItems)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="grid place-content-center !p-[10px]">
          <Settings size={16} />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Exchange</DialogTitle>
        </DialogHeader>

        <FilterRow
          title="Exchanges"
          className="border-none"
          items={items}
          selectedState={[selectedItems, setSelectedItems]}
        />

        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              disabled={selectedItems.length === 0}
              onClick={() => setActiveItems(selectedItems)}
            >
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ExchangesDialog
