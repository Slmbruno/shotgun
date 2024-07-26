'use client'

import React, { useState } from 'react'
import { Filter } from 'lucide-react'

import {
  Dialog,
  DialogTitle,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../../components/ui/Dialog'

import { MarketKeys } from '../../../constants/markets'
import Filters from '../Filters'
import { useSettingsStore } from '../../../stores'

type Props = {
  itemsState: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const ProtocolsDialog = ({ itemsState }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const filters = useSettingsStore((s) => s.filters)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-text-secondary" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>

        <Filters
          filters={filters}
          selectedProtocols={itemsState}
          onSubmit={() => setIsOpen(false)}
        />

        {/* <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              disabled={selectedItems.length === 0}
              onClick={() => setActiveItems(selectedItems)}
            >
              Save
            </Button>
          </DialogClose>
        </DialogFooter> */}
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
