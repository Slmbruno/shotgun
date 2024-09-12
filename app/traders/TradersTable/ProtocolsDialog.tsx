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
import FiltersMenu from '../FiltersMenu'

import { useSettingsStore } from '../../../stores'
import { ProtocolKeys } from '../../../constants/protocols'

type Props = {
  itemsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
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

        <div className="flex size-full flex-col">
          <FiltersMenu
            filters={filters}
            selectedProtocols={itemsState}
            onSubmit={() => setIsOpen(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
