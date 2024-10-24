"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { ProtocolKeys } from "~/constants/protocols"
import FiltersMenu from "./FiltersMenu"

type Props = {
  itemsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

//TOD0: DUPLICATED NAME
const ProtocolsDialog = ({ itemsState }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-primary-light" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>

        <div className="flex size-full flex-col">
          <FiltersMenu selectedProtocols={itemsState} onSubmit={() => setIsOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
