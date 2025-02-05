import React from "react"
import { TouchableOpacity } from "react-native"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"

import { usePerpsStore } from "@shotgun/zustand"

import { Filter } from "~/lib/icons/Filter"
import FiltersMenu from "./FiltersMenu"

const FiltersDialog = () => {
  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <TouchableOpacity className="p-4">
          <Filter className="stroke-primary" />
        </TouchableOpacity>
      </DialogTrigger>

      <DialogContent className="h-[500px]">
        <DialogHeader>
          <DialogTitle>Edit filters</DialogTitle>
          <DialogDescription>
            Make changes to your filters here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>

        <FiltersMenu filters={filters} resetPagination={resetPagination} setFilters={setFilters} />
      </DialogContent>
    </Dialog>
  )
}

export default FiltersDialog
