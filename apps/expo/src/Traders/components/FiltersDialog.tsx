import React from "react"
import { TouchableOpacity } from "react-native"
import { Filter as FilterIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"

import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"
import { usePerpsStore } from "@shotgun/zustand"

import FiltersMenu from "./FiltersMenu"

const FiltersDialog = () => {
  const filters = usePerpsStore((s) => s.filters)
  const { resetPagination, setFilter } = usePerpsStore((s) => s.actions)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <TouchableOpacity className="p-4">
          <FilterIcon size={16} className="stroke-primary" />
        </TouchableOpacity>
      </DialogTrigger>

      <DialogContent className="h-[500px]">
        <DialogHeader>
          <DialogTitle>Edit filters</DialogTitle>
          <DialogDescription>
            Make changes to your filters here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>

        <FiltersMenu
          filters={filters}
          resetPagination={resetPagination}
          setFilter={
            setFilter as (
              filter: PerpsFilterKey | SpotFilterKey,
              key: keyof Filter<PerpsFilterKey | SpotFilterKey>,
              value: boolean | number | string
            ) => void
          }
        />
      </DialogContent>
    </Dialog>
  )
}

export default FiltersDialog
