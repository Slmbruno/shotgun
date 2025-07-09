"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import FiltersMenu from "../../_components/FiltersMenu"
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import { Filters } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  filters: Filters<T>
  defaults: Filters<T>
  setFilters: (filters: Filters<T>) => void

  resetPagination: () => void
  resetFilters: () => void
}

const FiltersSheet = <T extends PerpsFilterKey | SpotFilterKey>({
  filters,
  setFilters,
  resetPagination,
  defaults,
  resetFilters,
}: Props<T>) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-primary" />
      </DialogTrigger>

      <DialogContent width="mobile">
        <FiltersMenu
          modal
          filters={filters}
          setFilters={setFilters}
          onSubmit={() => setIsOpen(false)}
          defaults={defaults}
          resetPagination={resetPagination}
          resetFilters={resetFilters}
        />
      </DialogContent>
    </Dialog>
  )
}

export default FiltersSheet
