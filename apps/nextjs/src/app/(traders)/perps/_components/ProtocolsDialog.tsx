"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import FiltersMenu from "../../_components/FiltersMenu"
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import { PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { usePerpsStore } from "@shotgun/zustand"

const ProtocolsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-primary" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <FiltersMenu
          modal
          filters={filters}
          setFilters={setFilters}
          onSubmit={() => setIsOpen(false)}
          defaults={PERPS_FILTERS_DEFAULTS}
          resetPagination={resetPagination}
        />
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog
