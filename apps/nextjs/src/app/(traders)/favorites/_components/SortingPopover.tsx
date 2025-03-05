import React, { useState } from "react"
import { Check, SortDescIcon } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { perpsSortArray } from "../../perps/_hooks/usePerpsQueryState"

import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { cn } from "@shotgun/utils"

const SortingPopover = () => {
  const [{ sortBy }, setParams] = useFavoritesQueryState()

  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="p-2">
        <SortDescIcon size={16} />
      </PopoverTrigger>

      <PopoverContent align="end">
        {perpsSortArray.map((entry) => (
          <button
            onClick={async () => {
              await setParams({ sortBy: entry })
              setIsOpen(false)
            }}
            key={entry}
            className={cn(
              "relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs outline-none focus:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-50 lg:text-sm"
            )}
          >
            Highest {statsKeysLabelMap[entry as TierStatsKeys]}
            <span className="absolute right-2 flex size-3.5 items-center justify-center">
              {sortBy === entry && <Check className="size-4 stroke-primary" />}
            </span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

export default SortingPopover
