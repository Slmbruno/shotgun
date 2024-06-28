'use client'

import React, { useState } from 'react'
import { Check, Plus } from 'react-feather'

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
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { TraderStatsFilter, statsKeysLabelMap } from '../../../types'
import { FILTER_DEFAULTS, TradersFilters } from '../../../constants/filters'

type Props = {
  activeFiltersState: [TradersFilters, React.Dispatch<React.SetStateAction<TradersFilters>>]
}

const availableFilters = Object.keys(FILTER_DEFAULTS) as TraderStatsFilter[]

const AddFilterDialog = ({ activeFiltersState }: Props) => {
  const [activeFilters, setActiveFilters] = activeFiltersState

  const [selectedFilters, setSelectedFilters] = useState<TraderStatsFilter[]>([])

  const handleItemToggle = (key: TraderStatsFilter) => {
    setSelectedFilters((prev) => {
      if (prev.includes(key)) {
        return prev.filter((entry) => entry !== key)
      }

      return [...prev, key]
    })
  }

  const onSubmit = () => {
    setActiveFilters((prev) => {
      return {
        ...prev,
        ...selectedFilters.reduce((acc, filter) => {
          acc[filter] = FILTER_DEFAULTS[filter]

          return acc
        }, {} as TradersFilters),
      }
    })
  }

  return (
    <Dialog onOpenChange={() => setSelectedFilters([])}>
      <DialogTrigger
        className="w-full"
        disabled={Object.values(activeFilters).length === Object.values(availableFilters).length}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex w-full items-center gap-2 border-y border-border-background px-3 py-4 text-primary-dark hover:bg-hover">
              <Plus size={20} />
              <p>Add Filter</p>
            </div>
          </TooltipTrigger>

          {Object.values(activeFilters).length === Object.values(availableFilters).length && (
            <TooltipContent>
              <p>All Filters Selected</p>
            </TooltipContent>
          )}
        </Tooltip>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <div className="custom-scrollbar flex max-h-96 flex-col overflow-y-scroll">
          {availableFilters
            .filter((entry) => !activeFilters[entry])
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
