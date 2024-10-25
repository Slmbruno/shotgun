"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import FiltersMenu from "./FiltersMenu"

//TOD0: DUPLICATED NAME
const ProtocolsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-primary-light" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <FiltersMenu modal onSubmit={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
