"use client"

import React, { useState } from "react"

import FilterRow from "~/app/(_qa-testing)/markets/_components/FiltersDialog/FiltersRow"
import { Button, Image } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolInfo, ProtocolKeys } from "@shotgun/types/protocols"

type Props = {
  items: ProtocolInfo[]
  itemsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

//TOD0: DUPLICATED NAME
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
