'use client'

import React, { useState } from 'react'
import { Check } from 'react-feather'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../../components/ui/Dialog'
import { Button } from '../../../components/ui'

import { FilterKey, statsKeysLabelMap } from '../../../types'
import { Filter, FILTER_DEFAULTS } from '../../../constants/filters'

type Props = {
  activeFiltersState: [Filter[], React.Dispatch<React.SetStateAction<Filter[]>>]
}

const availableFilters = Object.keys(FILTER_DEFAULTS) as FilterKey[]

const AddFilterDialog = ({ activeFiltersState }: Props) => {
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
      .map((filter) => FILTER_DEFAULTS[filter])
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
          Add Filters
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <div className="custom-scrollbar flex max-h-96 flex-col overflow-y-scroll">
          {availableFilters
            .filter((entry) => !activeFilters.some((e) => e.filter === entry))
            .map((entry, idx) => (
              <button
                key={idx}
                onClick={() => handleItemToggle(entry)}
                className="flex items-center justify-between px-4 py-[10px] hover:bg-hover"
              >
                <p>{statsKeysLabelMap[entry]}</p>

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
