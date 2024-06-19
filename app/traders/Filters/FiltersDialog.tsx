'use client'

import React, { useMemo, useState } from 'react'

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
import { Button, Image, Switch } from '../../../components/ui'

import { cn } from '../../../utils'
import { MARKETS, MarketInfo, MarketKeys } from '../../../constants/markets'

type Props = {
  items: MarketInfo[]
  itemsState: [MarketKeys[], React.Dispatch<React.SetStateAction<MarketKeys[]>>]
}

const FiltersDialog = ({ items, itemsState }: Props) => {
  const [activeItems, setActiveItems] = itemsState
  const [selectedItems, setSelectedItems] = useState(activeItems)

  const isAllSelected = useMemo(() => {
    if (selectedItems.length === 0) return false

    return items.every((entry) => selectedItems.includes(entry.key))
  }, [selectedItems, items])

  const handleSelectAll = () => {
    const unselectedItems = selectedItems.filter((entry) => !items.some((e) => e.key === entry))

    setSelectedItems(
      isAllSelected ? unselectedItems : items.map((e) => e.key).concat(unselectedItems)
    )
  }

  const handleItemToggle = (key: MarketKeys) => {
    setSelectedItems((prev) => {
      if (prev.includes(key)) {
        return prev.filter((entry) => entry !== key)
      }

      return [...prev, key]
    })
  }

  return (
    <Dialog>
      <DialogTrigger asChild className="w-full">
        <Button
          variant="clear"
          className="flex h-10 w-full items-center justify-end rounded-[10px] border border-border px-2"
        >
          {activeItems.map((protocol, idx) => (
            <Image
              alt=""
              key={idx}
              src={MARKETS[protocol].image}
              className="size-4 rounded-full border border-border"
            />
          ))}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Protocol</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between bg-background-surface px-4 py-2">
          <div className="flex gap-2">
            <p>Protocols</p>
            <div className="grid size-4 place-content-center rounded-full"></div>
          </div>

          <Switch checked={isAllSelected} onCheckedChange={handleSelectAll} />
        </div>

        <div
          className={cn(
            'custom-scrollbar grid h-[250px] max-h-full grid-cols-2 flex-col gap-4 overflow-y-scroll p-4 sm:grid-cols-3'
          )}
        >
          {items.map((entry, idx) => (
            <button
              key={idx}
              onClick={() => handleItemToggle(entry.key)}
              className={cn(
                'flex h-10 cursor-pointer items-center gap-2 truncate rounded-[10px] border px-2 py-2 hover:bg-border-secondary',
                !!selectedItems.includes(entry.key)
                  ? 'border-primary bg-background'
                  : 'border-border bg-inherit'
              )}
            >
              <Image
                src={entry.image}
                alt="chain"
                height={16}
                width={16}
                className="rounded-full"
              />
              {/* <OverflowTooltip content={entry.name} className="text-sm" /> */}
              {entry.name}
            </button>
          ))}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              disabled={selectedItems.length === 0}
              onClick={() => setActiveItems(selectedItems)}
            >
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default FiltersDialog
