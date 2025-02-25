"use client"

import React, { useState } from "react"
import { Check } from "lucide-react"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Filter, PERPS_FILTERS_DEFAULTS } from "@shotgun/constants/filters"
import { FilterKey, statsKeysLabelMap } from "@shotgun/types"

type Props = {
  activeFiltersState: [Filter[], React.Dispatch<React.SetStateAction<Filter[]>>]
}

const availableFilters = Object.keys(PERPS_FILTERS_DEFAULTS) as FilterKey[]

const AddFilterDialog = ({ activeFiltersState }: Props) => {
  const [sortBy, setSortBy] = useState("Alphabetically")
  const [activeFilters, setActiveFilters] = activeFiltersState
  const [selectedFilters, setSelectedFilters] = useState<FilterKey[]>([])

  const handleItemToggle = (key: FilterKey) => {
    setSelectedFilters((prev) => {
      if (prev.includes(key)) {
        return prev.filter((entry) => entry !== key)
      }

      return [...prev, key]
    })
  }

  const onSubmit = () => {
    const newFilters = selectedFilters
      .map((filter) => PERPS_FILTERS_DEFAULTS[filter])
      .filter((e) => e !== undefined)

    setActiveFilters((prev) => [...prev, ...newFilters])
  }

  return (
    <Dialog onOpenChange={() => setSelectedFilters([])}>
      <DialogTrigger
        className="w-full"
        asChild
        disabled={Object.values(activeFilters).length === Object.values(availableFilters).length}
      >
        <Button variant="outline" className="flex-1">
          + Add Filter
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between border-b border-border-secondary px-4 py-3">
          <p>Sort By:</p>
          <Select defaultValue="Most Common" onValueChange={(val) => setSortBy(val)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Alphabetically">Alphabetically</SelectItem>
              <SelectItem value="Most Common">Most Common</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="custom-scrollbar flex max-h-96 flex-col overflow-y-auto">
          {availableFilters
            .filter((entry) => !activeFilters.some((e) => e.filter === entry))
            .sort((a, b) => {
              if (sortBy === "Alphabetically") {
                return a.localeCompare(b)
              }

              const isACommon = PERPS_FILTERS_DEFAULTS[a]?.common
              const isBCommon = PERPS_FILTERS_DEFAULTS[b]?.common

              if (isACommon && !isBCommon) {
                return -1
              } else if (!isACommon && isBCommon) {
                return 1
              }

              return 0
            })
            .map((entry, idx) => (
              <button
                key={idx}
                onClick={() => handleItemToggle(entry)}
                className="flex items-center justify-between px-4 py-[10px] hover:bg-hover"
              >
                <div className="flex items-center gap-3">
                  <p>{statsKeysLabelMap[entry]}</p>
                  {PERPS_FILTERS_DEFAULTS[entry]?.common && (
                    <p className="text-muted-foreground">(Most Common)</p>
                  )}
                </div>

                {!!selectedFilters.includes(entry) && (
                  <Check className="stroke-primary" size={20} />
                )}
              </button>
            ))}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-full" onClick={onSubmit}>
              Add
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddFilterDialog
