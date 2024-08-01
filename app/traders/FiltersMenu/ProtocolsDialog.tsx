'use client'

import React, { useState } from 'react'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../../components/ui/Dialog'
import { Button, Image } from '../../../components/ui'
import FilterRow from '../../markets/MarketsTable/FiltersRow'

import { MARKETS, MarketInfo, MarketKeys } from '../../../constants/markets'

type Props = {
  items: MarketInfo[]
  itemsState: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const ProtocolsDialog = ({ items, itemsState }: Props) => {
  const [activeItems, setActiveItems] = itemsState
  const [selectedItems, setSelectedItems] = useState(activeItems)

  const iconsToDisplay = activeItems.length === 0 ? items.map((e) => e.key) : activeItems

  return (
    <Dialog>
      <DialogTrigger asChild className="w-full">
        <Button
          variant="clear"
          className="flex h-10 w-full items-center justify-end rounded-[10px] border border-border px-2"
        >
          {iconsToDisplay.map((protocol, idx) => (
            <Image
              alt=""
              key={idx}
              src={MARKETS[protocol].image}
              className="size-4 rounded-full border border-border"
            />
          ))}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Protocol</DialogTitle>
        </DialogHeader>

        <FilterRow
          title="Protocols"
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

export default ProtocolsDialog
