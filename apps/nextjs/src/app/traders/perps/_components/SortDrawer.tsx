import React, { useState } from "react"
import { ArrowDownUp } from "lucide-react"

import usePerpsQueryState, { perpsSortArray } from "../_hooks/usePerpsQueryState"

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import { Label } from "~/components/ui/Label"
import { RadioGroup, RadioGroupItem } from "~/components/ui/RadioGroup"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"

const SortDrawer = () => {
  const [isOpen, setIsOpen] = useState(false)

  const [{ sortBy }, setParams] = usePerpsQueryState()

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger className="p-2">
        <ArrowDownUp size={16} />
      </DrawerTrigger>

      <DrawerContent className="h-[75dvh]">
        <DrawerHeader>
          <ArrowDownUp size={16} className="stroke-foreground-tertiary" />
          <DrawerTitle>Sort by</DrawerTitle>
        </DrawerHeader>

        <RadioGroup className="flex flex-col gap-6 px-4 py-6" defaultValue={sortBy}>
          {perpsSortArray.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem
                key={entry}
                id={entry}
                value={entry}
                onClick={async () => {
                  await setParams({ sortBy: entry })
                  setIsOpen(false)
                }}
              />
              <Label htmlFor={entry}> Highest {statsKeysLabelMap[entry as TierStatsKeys]}</Label>
            </div>
          ))}
        </RadioGroup>
      </DrawerContent>
    </Drawer>
  )
}

export default SortDrawer
