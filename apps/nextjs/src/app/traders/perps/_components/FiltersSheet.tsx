"use client"

import React, { useState } from "react"
import { Filter as FilterIcon } from "lucide-react"

import FiltersMenu from "../../_components/FiltersMenu"
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import { Filter, Filters } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  filters: Filters<T>
  defaults: Filters<T>

  resetPagination: () => void
  resetFilters: () => void
  setFilter: (filter: T, key: keyof Filter<T>, value: boolean | number | string) => void
}

const FiltersSheet = <T extends PerpsFilterKey | SpotFilterKey>({
  filters,
  resetPagination,
  defaults,
  resetFilters,
  setFilter,
}: Props<T>) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <FilterIcon size={16} className="stroke-primary" />
      </DialogTrigger>

      <DialogContent width="mobile">
        <FiltersMenu
          modal
          filters={filters}
          defaults={defaults}
          setFilter={setFilter}
          resetPagination={resetPagination}
          resetFilters={resetFilters}
        />
      </DialogContent>
    </Dialog>
  )
}

export default FiltersSheet
