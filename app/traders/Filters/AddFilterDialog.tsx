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
  DialogDescription,
} from '../../../components/ui/Dialog'
import { Button } from '../../../components/ui'

type Props = {
  filters: string[]
  activeFilters: [string[], React.Dispatch<React.SetStateAction<string[]>>]
}

const AddFilterDialog = ({ filters, activeFilters }: Props) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  const handleItemToggle = (key: string) => {
    setSelectedItems((prev) => {
      if (prev.includes(key)) {
        return prev.filter((entry) => entry !== key)
      }

      return [...prev, key]
    })
  }

  return (
    <Dialog onOpenChange={() => setSelectedItems([])}>
      <DialogTrigger className="w-full" disabled={activeFilters[0].length === filters.length}>
        <div className="flex w-full items-center gap-2 border-y border-border-background px-3 py-4 text-primary-dark hover:bg-hover">
          <Plus size={20} />
          <p>Add Filter</p>
        </div>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Add Filter</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        <div className="flex flex-col">
          {filters
            .filter((entry) => !activeFilters[0].includes(entry))
            .map((entry, idx) => (
              <button
                key={idx}
                onClick={() => handleItemToggle(entry)}
                className="flex items-center justify-between px-4 py-[10px] hover:bg-hover"
              >
                <p>{entry}</p>

                {!!selectedItems.includes(entry) && <Check className="stroke-primary" size={20} />}
              </button>
            ))}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              onClick={() => activeFilters[1]((prev) => [...prev, ...selectedItems])}
            >
              Add
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddFilterDialog
