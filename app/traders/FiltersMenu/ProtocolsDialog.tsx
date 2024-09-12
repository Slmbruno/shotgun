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

import { PROTOCOLS, ProtocolInfo, ProtocolKeys } from '../../../constants/protocols'

type Props = {
  items: ProtocolInfo[]
  itemsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

const ProtocolsDialog = ({ items, itemsState }: Props) => {
  const [activeItems, setActiveItems] = itemsState
  const [selectedItems, setSelectedItems] = useState(activeItems)

  const iconsToDisplay = activeItems.length === 0 ? items.map((e) => e.key) : activeItems

  return (
    <Dialog>
      <DialogTrigger asChild className="w-full">
        <Button
          variant="outline"
          className="flex h-10 w-full items-center justify-end rounded-[10px] border border-border px-2"
        >
          {iconsToDisplay.map((protocol, idx) => (
            <Image
              alt=""
              key={idx}
              src={PROTOCOLS[protocol].image}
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
            <Button className="w-full" onClick={() => setActiveItems(selectedItems)}>
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
